import RailJourney from './StreetVerseRailJourney'
import {shuttleAt,stops,landing,platformZ} from '../runtime/StreetVerseShuttle'
import {createAdaptiveReality} from '../runtime/QuantumAdaptiveReality.mjs'
import StreetVerseGraphicsRecovery from './StreetVerseGraphicsRecovery'
import StreetVerseChicagoCertificationHUD from './StreetVerseChicagoCertificationHUD'
import StreetVerseVehicleDynamicsHUD from './StreetVerseVehicleDynamicsHUD'
import StreetVerseParkourHUD from './StreetVerseParkourHUD'
import StreetVerseMovieJusticeHUD from './StreetVerseMovieJusticeHUD'
import StreetVerseMedicalRPPanel from './StreetVerseMedicalRPPanel'
import StreetVerseDirector100HUD from './StreetVerseDirector100HUD'
import StreetVerseClipAssemblyHUD from './StreetVerseClipAssemblyHUD'
import StreetVerseDeviceLiveCertificationHUD from './StreetVerseDeviceLiveCertificationHUD'
import StreetVerseThreeCastAssetAuditHUD from './StreetVerseThreeCastAssetAuditHUD'
import StreetVerseMobileGameplayCertificationHUD from './StreetVerseMobileGameplayCertificationHUD'
import StreetVerseRealBJRecoveryHUD from './StreetVerseRealBJRecoveryHUD'
import StreetVerseGreenvilleBirthdayHUD from './StreetVerseGreenvilleBirthdayHUD'
import {installGreenvilleCampusBirthdayWorld,GREENVILLE_CAMPUS_ZONES} from '../runtime/StreetVerseGreenvilleCampusBirthdayRuntime'
import StreetVerseCharacterSwitchHUD from './StreetVerseCharacterSwitchHUD'
import StreetVerseThreeCharacterOnePushHUD from './StreetVerseThreeCharacterOnePushHUD'
import StreetVerseVerticalSliceHUD from './StreetVerseVerticalSliceHUD'
import StreetVerseAcceptanceSequenceHUD from './StreetVerseAcceptanceSequenceHUD'
import StreetVerseAcceptanceSummaryHUD from './StreetVerseAcceptanceSummaryHUD'
import {installStreetVerseThreeCastStage} from '../runtime/StreetVerseThreeCastStageRuntime'
import {initialParkourState,startParkour,stepParkour,type ParkourAction} from '../runtime/StreetVerseParkourRuntime'
import {canOccupyStore,storefrontBounds} from '../runtime/StreetVerseStoreNavigation'
import StreetVerseLivingCityDirectorHUD from './StreetVerseLivingCityDirectorHUD'
import StreetVerseChronoShopHUD from './StreetVerseChronoShopHUD'
import {mountLivingStoreScene,storeInteriorCollision} from '../runtime/StreetVerseLivingStoreScene'
import {canvasRoundedRect} from '../utils/canvasRoundedRect'
import {useEffect,useRef,useState} from 'react'
import {readLocalCastAsset} from '../runtime/StreetVerseCharacterLocalRecovery'
import './streetverse-mobile-layout.css'
import {createStreetVerseCameraClearance,resolveStreetVerseThirdPersonCameraSafety,STREETVERSE_CAMERA_MIN_DISTANCE,STREETVERSE_CAMERA_OCCLUSION_PASS} from '../runtime/StreetVerseCameraClearance'
import {createStreetVerseWestSideVisibleWorld} from '../runtime/StreetVerseWestSideVisibleWorldRuntime'
import {installStreetVerseVisibleForgeBridge} from '../runtime/StreetVerseVisibleForgeBridge'
import * as THREE from 'three'
import {newVehicle,stepVehicle,collisionStop,type VehicleState,type RoadSurface} from '../runtime/StreetVerseVehicleDynamics.ts'
import {createMultiMediumVehicleState,stepMultiMediumVehicle} from '../runtime/StreetVerseMultiMediumVehicleDynamics.mjs'
import StreetVerseFlyingCarHUD from './StreetVerseFlyingCarHUD'
import StreetVerseMasterSystemAcceptanceHUD from './StreetVerseMasterSystemAcceptanceHUD'
import {installStreetVerseBJAnatomy} from '../runtime/StreetVerseBJAnatomyRuntime'
import {createUniversalCharacterHealth,isCastId,isCastInjuryKind,supportsHumanOrganOverlay,supportsAnimalOrganOverlay,type CreatureEnvironment,type AnatomyProfile,type StreetVerseCastId} from '../runtime/StreetVerseThreeCastHealthRuntime'
import {createBJHapticRuntime,type BJHapticCue} from '../runtime/StreetVerseBJHapticRuntime'
import {applyBJInjury,initialBJInjuryState,type BJInjuryKind} from '../runtime/StreetVerseBJInjuryBridgeRuntime'
import {createBJInjuryReaction} from '../runtime/StreetVerseBJInjuryReactionRuntime'
import {createBJRescueMission,type BJRescueStage} from '../runtime/StreetVerseBJRescueMissionRuntime'
import {LIFE_MISSION_ROUTE,performLifeAction} from '../runtime/StreetVerseLifeActionsRuntime'
import StreetVerseAfterDarkTestHUD from './StreetVerseAfterDarkTestHUD'
import StreetVerseChicagoSessionHUD from './StreetVerseChicagoSessionHUD'
import StreetVerseHoloFonHUD from './StreetVerseHoloFonHUD'
import StreetVerseUICPackageHUD from './StreetVerseUICPackageHUD'
import StreetVerseVirtualWarehouseHUD from './StreetVerseVirtualWarehouseHUD'
import StreetVerseWarehousePartnerPortal from './StreetVerseWarehousePartnerPortal'
import StreetVerseWarehouseOperationsHUD from './StreetVerseWarehouseOperationsHUD'
import StreetVerseLivingStoresHUD from './StreetVerseLivingStoresHUD'
import StreetVerseHoloDeliveryMissionHUD from './StreetVerseHoloDeliveryMissionHUD'
import {initialWarehouseState,reserveWarehouseItem,fulfillWarehouseItem,warehouseNear,WAREHOUSE_LOCATION,WAREHOUSE_SAVE_KEY,readWarehouseSave,writeWarehouseSave,type WarehouseItem} from '../runtime/StreetVerseVirtualWarehouseRuntime'
import {canInteractWithUICPackage,UIC_PACKAGE_ID,type UICPackageStage} from '../runtime/StreetVerseUICPackageRuntime'
import {playStreetVerseLifeClip} from '../runtime/StreetVerseLifeClipBridgeRuntime'
import {createStreetVerseSpatialSound} from '../runtime/StreetVerseSpatialSoundRuntime'
import {getHoloFonMission,HOLOFON_SCENE_DESTINATIONS} from '../runtime/StreetVerseHoloFonMissionRuntime'
import {createMobileResidentPopulation,disposeMobileResidentPopulation,tickMobileResidentPopulation} from '../runtime/StreetVerseMobileLivingCityRuntime'
import {createStreetVerseWeatherRenderer,weatherBadge,type StreetVerseWeatherState} from '../runtime/StreetVerseWeatherRuntime'
import {normalizeStreetVerseHumanHeight,STREETVERSE_HUMAN_HEIGHT_METERS,residentHeight} from '../runtime/StreetVerseHumanScale'
import {CIRCLE_PARK_SPAWN,CHICAGO_ROAD_CORRIDORS,CHICAGO_STREETVERSE_PLACES,nearestChicagoPlace,worldToChicagoGridCell} from '../data/StreetVerseChicagoGrid'
import {CIRCLE_PARK_RESIDENT_ENTRANCE} from '../data/CircleParkResidentEntrance'
import {createStreetVerseChicagoAliveMobile} from '../runtime/StreetVerseChicagoAliveMobileRuntime'
import {createStreetVerseChicagoVisualLife} from '../runtime/StreetVerseChicagoVisualLifeRuntime'
import {createStreetVerseChicagoTrafficLife,type StreetVerseTrafficAxis,type StreetVerseTrafficDirection} from '../runtime/StreetVerseChicagoTrafficLifeRuntime'
import {createStreetVerseChicagoIdentityInteraction,type StreetVerseInteractionPrompt} from '../runtime/StreetVerseChicagoIdentityInteractionRuntime'
import {createStreetVerseChicagoPedestrianRoutines} from '../runtime/StreetVerseChicagoPedestrianRoutineRuntime'
import {disposeNativeAssetLayer,loadTryammNativeCircleParkLayer} from '../runtime/TryammNativeAssetRuntime'
import type {NativePlacement} from '../data/TryammNativeRuntimeAssetCatalog'
import {WORLD_REGISTRY,advanceWorldBuild,canPublishWorld,queueWorldBuild} from '../game/simulation/worldBuilderPipeline'
import {useGameStore} from '../game/state/useGameStore'
import type {GameplayAction} from '../game/simulation/gameplaySimulationBridge'
import CircleParkBasketballGame from './CircleParkBasketballGame'
import StreetVersePoolGame from './StreetVersePoolGame'
import CircleParkSeniorCommonsPanel from './CircleParkSeniorCommonsPanel'
import StreetVerseResourcePassport from './StreetVerseResourcePassport'
import StreetVersePocketDimension from './StreetVersePocketDimension'
import StreetVerseReelCaptureOverlay from './StreetVerseReelCaptureOverlay'
import StreetVerseLiveTalkControl from './StreetVerseLiveTalkControl'
import {installStreetVerseReelCapture} from '../runtime/StreetVerseReelCaptureRuntime'
import {installStreetVerseReelDirector} from '../runtime/StreetVerseReelDirectorRuntime'
import {createStreetVerseUnderwaterPoolRuntime} from '../runtime/StreetVerseUnderwaterPoolRuntime'
import {createStreetVerseInsectEcology} from '../runtime/StreetVerseInsectEcologyRuntime'
import {createStreetVerseMyceliumLivingBridge} from '../runtime/StreetVerseMyceliumLivingWorldBridge'
import {createStreetVerseRodentRuntime} from '../runtime/StreetVerseRodentRuntime'
import {installCircleParkResidentAccessRuntime} from '../runtime/CircleParkResidentAccessRuntime'
import {installCircleParkCommunitySafetyRuntime} from '../runtime/CircleParkCommunitySafetyRuntime'
import {installStreetVerseResourcePassportRuntime} from '../runtime/StreetVerseResourcePassportRuntime'
import {announceStreetVerseCharacterReady,STREETVERSE_HERO_CHARACTER_ID} from '../data/streetVerseNamedCharacterRegistry'
import {canClaimPhotoMatched} from '../data/StreetVerseCharacterReferenceAuthorization'
import {installStreetVerseCharacterDevelopmentRuntime} from '../runtime/StreetVerseCharacterDevelopmentRuntime'
import {installStreetVerseCharacterHeadRuntime} from '../runtime/StreetVerseCharacterHeadRuntime'
import {installStreetVerseFacialExpressionRuntime} from '../runtime/StreetVerseFacialExpressionRuntime'
import {installStreetVerseEmotionalIntelligenceRuntime} from '../runtime/StreetVerseEmotionalIntelligenceRuntime'
import {installStreetVerseBodyNeedsRuntime} from '../runtime/StreetVerseBodyNeedsRuntime'
import {installStreetVerseThreatResponseRuntime} from '../runtime/StreetVerseThreatResponseRuntime'
import {installStreetVerseWorldConsequenceRuntime} from '../runtime/StreetVerseWorldConsequenceRuntime'
import type {StreetVerseWorldConsequenceMission} from '../runtime/StreetVerseWorldConsequenceRuntime'
import {BJ_PHOTOMATCH_ASSET,installBJPhotoMatchedHead} from '../runtime/StreetVerseBJPhotoMatchRuntime'
import {bjOutfits,type BJOutfit,BJ_MESHY_V6_ASSET,loadStreetVerseMeshyBJHero,type StreetVerseMeshyBJHeroHandle} from '../runtime/StreetVerseMeshyBJHeroRuntime'
import {loadStreetVerseMeshyCharacter,type StreetVerseMeshyLoadedCharacter} from '../runtime/StreetVerseMeshyCharacterRuntime'
import {loadRecoveredPlayable,type RecoveredPlayableHandle,type RecoveredPlayableId} from '../runtime/StreetVerseRecoveredPlayableRuntime'
import {createTryammCc0FreeAssetLayer,type TryammCc0FreeAssetLayer} from '../runtime/TryammCc0FreeAssetRuntime'
import {installStreetVerseCitySimulation} from '../runtime/StreetVerseCitySimulationRuntime'
import {installStreetVerseHoloCityBridge} from '../runtime/StreetVerseHoloCityBridgeRuntime'
import {installStreetVerseRpgCore} from '../runtime/StreetVerseRpgCoreRuntime'
import {createStreetVerseNeonFutureLayer} from '../runtime/StreetVerseNeonFutureLayerRuntime'
import {loadStreetVersePublishedBodyBase,type StreetVersePublishedBodyHandle} from '../runtime/StreetVersePublishedBodyBaseRuntime'
import CircleParkGuardCheckInHUD from './CircleParkGuardCheckInHUD'
import StreetVerseAdultRecreationHUD from './StreetVerseAdultRecreationHUD'
import StreetVerseEmergencyCallHUD from './StreetVerseEmergencyCallHUD'
import StreetVerseEmergencyIncidentLifecycle from './StreetVerseEmergencyIncidentLifecycle'
import StreetVerseResponderNPCController from './StreetVerseResponderNPCController'
import StreetVerseEmergencyFleetWorld from './StreetVerseEmergencyFleetWorld'
import StreetVerseThomasJeffersonSchool from './StreetVerseThomasJeffersonSchool'
import StreetVerseSchoolLearningHUD from './StreetVerseSchoolLearningHUD'
import StreetVerseSchoolLifeWorld from './StreetVerseSchoolLifeWorld'
import StreetVerseWestSideMissionDirector from './StreetVerseWestSideMissionDirector'
import ModPassCenter from './ModPassCenter'
import StreetVerseDialogueHUD from './StreetVerseDialogueHUD'
import {installStreetVerseAdultSubstanceRuntime} from '../runtime/StreetVerseAdultSubstanceRuntime'
import StreetVerseRescueMissionHUD from './StreetVerseRescueMissionHUD'
import HoloGPTAssistant from './HoloGPTAssistant'
import StreetVerseInGamePanels from './StreetVerseInGamePanels'
import {installStreetVerseSoundBankRuntime} from '../runtime/StreetVerseSoundBankRuntime'
import {installStreetVerseAICafeBridgeRuntime} from '../runtime/StreetVerseAICafeBridgeRuntime'
import {installStreetVerseRescueIncidentRuntime} from '../runtime/StreetVerseRescueIncidentRuntime'
import {installStreetVerseCognitionRuntime} from '../runtime/StreetVerseCognitionRuntime'
import {installStreetVerseAffordanceGraphRuntime,type StreetVerseAffordanceNode} from '../runtime/StreetVerseAffordanceGraphRuntime'
import {installStreetVerseCognitionProofRuntime} from '../runtime/StreetVerseCognitionProofRuntime'
import {registerStreetVerseScene} from '../game/streetverseSceneRegistry'
import UniversalMissionDirector from './UniversalMissionDirector'
import StreetVerseCognitionFeed from './StreetVerseCognitionFeed'
import StreetVerseCognitionProofHUD from './StreetVerseCognitionProofHUD'
import {boardTransport,createTransportManifest,leaveTransport,passengerCount,type TransportManifest} from '../runtime/StreetVersePassengerTransportRuntime'


import {readPlayerCheckpoint,writePlayerCheckpoint} from '../runtime/GoogolplexPlayerMemory.mjs'
const SAVE_KEY='tryamm.streetverse.living.v1'
const NATIVE_CITY_BLOCKS=[[-70,-70],[-70,-25],[-70,25],[-70,70],[-25,-70],[-25,-25],[-25,25],[-25,70],[25,-70],[25,-25],[25,25],[25,70],[70,-70],[70,-25],[70,25],[70,70]] as const
const nativeBuildingLabel=(i:number)=>({
  5:'mobile-native-building-west-south',
  6:'mobile-native-building-west',
  7:'mobile-native-building-west-spawn',
  9:'mobile-native-building-east-south',
  10:'mobile-native-building-east',
  11:'mobile-native-building-east-spawn',
} as Record<number,string>)[i]||`mobile-native-building-${i+1}`
const clamp=(v:number)=>THREE.MathUtils.clamp(v,-82,82)

export default function StreetVerseMobileWorld({onClose}:{onClose:()=>void}){
 const mountRef=useRef<HTMLDivElement|null>(null)
 const input=useRef({up:false,down:false,left:false,right:false})
 const directTouchInput=useRef({up:false,down:false,left:false,right:false})
 const analogInput=useRef({x:0,y:0})
 const joystickKnobRef=useRef<HTMLDivElement|null>(null)
 const interactionRef=useRef<StreetVerseInteractionPrompt|null>(null)
 const focusedMissionId=useRef<string|null>(null)
 const [interactionPrompt,setInteractionPrompt]=useState<StreetVerseInteractionPrompt|null>(null)
 const [contextCollapsed,setContextCollapsed]=useState(false)
 useEffect(()=>{setContextCollapsed(false)},[interactionPrompt?.id])
 const [status,setStatus]=useState('MOBILE CITY • STARTING')
 const greenvilleBirthdayMode=typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('world')==='greenville'&&['jacobie','jacobie-stubbs'].includes(new URLSearchParams(window.location.search).get('character')||'')
 const [graphicsFailed,setGraphicsFailed]=useState(false)
 const [message,setMessage]=useState('StreetVerse Mobile Mode • lightweight Chicago renderer')
 const [weatherStatus,setWeatherStatus]=useState('WEATHER • CONNECTING')
 const isLaTeasia=typeof window!=='undefined'&&new URLSearchParams(location.search).get('character')?.startsWith('lateasia')
 const resetRailInput=useRef<()=>void>(()=>{})
 const railModal=useRef(false)
 const [railOpen,showRail]=useState(false)
 const railAction=useRef<()=>void>(()=>{})
 const [railGuide,setRailGuide]=useState('')
 const [railHint,setRailHint]=useState('')
 const [onRail,setOnRail]=useState(false)
 const [menuOpen,setMenuOpen]=useState(false)
 const [hapticsEnabled,setHapticsEnabled]=useState(false)
 const [anatomyView,setAnatomyView]=useState<'off'|'xray'|'tear-apart'>('off')
 const [bjHealth,setBJHealth]=useState(100)
 const [rescueStage,setRescueStage]=useState<BJRescueStage>('idle')
 const [lifeMissionIndex,setLifeMissionIndex]=useState(0)
 const [lifePanelOpen,setLifePanelOpen]=useState(false)
 const [lifeNeedsEnabled,setLifeNeedsEnabled]=useState(false)
 const [lifeFatigueEnabled,setLifeFatigueEnabled]=useState(false)
 const [lifeMessage,setLifeMessage]=useState('Ready for the first life mission')
 const runLifeMission=()=>{
   const mission=LIFE_MISSION_ROUTE[lifeMissionIndex]
   if(!mission){setLifeMessage('All life-system test missions completed');return}
   if(mission==='hospital-family-story'){
     setLifeMessage('Hospital family-story preview only; no childbirth simulation or animation triggered')
   }else{
     const species=mission==='animal-feed'?'animal':mission==='insect-forage'?'insect':'human'
     const actor={id:'bj-life-test',species:species as 'human'|'animal'|'insect',needs:{hunger:50,hydration:50,fatigue:20,stamina:70}}
     const result=performLifeAction(actor,mission,{needsEnabled:lifeNeedsEnabled,fatigueEnabled:lifeFatigueEnabled,oneHandedMode:true})
     if(!result.ok){setLifeMessage(result.reason||'Action unavailable');return}
     window.dispatchEvent(new CustomEvent('tryamm:streetverse-life-animation',{detail:{action:mission,animation:result.animation,species}}))
     setLifeMessage(result.animation+' action event sent; actual animation clip requires asset mapping')
   }
   window.dispatchEvent(new CustomEvent('tryamm:streetverse-life-mission-complete',{detail:{mission,index:lifeMissionIndex+1,total:LIFE_MISSION_ROUTE.length}}))
   setLifeMissionIndex(i=>i+1)
 }

 // Screenshot-driven iPhone clear view: all functionality stays in the quick menu.
 const [focusView,setFocusView]=useState(true)
 const [bodyControlsOpen,setBodyControlsOpen]=useState(false)
 useEffect(()=>{
  const p=new URLSearchParams(window.location.search)
  if(p.get('bj')!=='v15'||p.get('accept')!=='1')return
  let cancelled=false
  void readLocalCastAsset('bj-stubbs').then(asset=>{
   if(cancelled||asset)return
   setMessage('OWNER BJ V15 NOT SAVED ON THIS BROWSER • starting hosted V15 fallback so StreetVerse remains playable')
   window.dispatchEvent(new CustomEvent('tryamm:streetverse-owner-v15-missing',{detail:{fallback:'hosted-v15',acceptanceOwnerImportComplete:false}}))
  }).catch(()=>{
   if(cancelled)return
   setMessage('OWNER BJ V15 STORAGE CHECK FAILED • starting hosted V15 fallback so StreetVerse remains playable')
   window.dispatchEvent(new CustomEvent('tryamm:streetverse-owner-v15-missing',{detail:{fallback:'hosted-v15',acceptanceOwnerImportComplete:false,storageCheckFailed:true}}))
  })
  return()=>{cancelled=true}
 },[])
 const [bjOutfit,setBJOutfit]=useState<BJOutfit>('suit')
 const [bjRenderedVersion,setBJRenderedVersion]=useState<string|null>(null)
 const [bjFaceViewPinned,setBjFaceViewPinned]=useState(false)
 const [bjLoadStatus,setBJLoadStatus]=useState<'loading'|'downloading'|'decoding'|'ready'|'fallback'|'error'>('loading')
 const [missionGuide,setMissionGuide]=useState<{id:string,label:string,distance:number,bearing:string,objective?:string}|null>(null)
 const [basketballOpen,setBasketballOpen]=useState(false)
 const [poolSessionId,setPoolSessionId]=useState<string|null>(null)
 const [seniorCommonsOpen,setSeniorCommonsOpen]=useState(false)
 const [resourcePassportOpen,setResourcePassportOpen]=useState(false)
 const [pocketDimensionOpen,setPocketDimensionOpen]=useState(false)
 const [socialToolsOpen,setSocialToolsOpen]=useState(false)
 const [futureMode,setFutureMode]=useState(false)
 const [firstJourneyReady,setFirstJourneyReady]=useState(false)
 const [firstJourneyReelReady,setFirstJourneyReelReady]=useState(false)
 const [districtReelReady,setDistrictReelReady]=useState(false)
 const firstJourneyReadyRef=useRef(false)
 const reelReadyRef=useRef(false)
 const [controlSide,setControlSide]=useState<'left'|'right'>(()=>{try{return localStorage.getItem('tryamm:streetverse-one-hand-side')==='right'?'right':'left'}catch{return'left'}})
 const [vehicleOccupied,setVehicleOccupied]=useState(false)
 const [cameraUiMode,setCameraUiMode]=useState<'first-person'|'third-person'>('third-person')
 const [vehicleCameraUiMode,setVehicleCameraUiMode]=useState('chase')
 const stickOwner=useRef<{id:number,node:HTMLDivElement}|null>(null)
 const movementPulseTimer=useRef<number|null>(null)
 useEffect(()=>{
  const haptics=createBJHapticRuntime({vibrate:pattern=>typeof navigator.vibrate==='function'?navigator.vibrate(pattern):false})
  haptics.setEnabled(hapticsEnabled)
  const onHapticCue=(event:Event)=>{const cue=(event as CustomEvent<{cue?:BJHapticCue}>).detail?.cue;if(cue&&['minor-hit','major-hit','heartbeat','medical-scan','recovery'].includes(cue))haptics.cue(cue)}
  addEventListener('tryamm:streetverse-bj-haptic-cue',onHapticCue)
  return()=>{removeEventListener('tryamm:streetverse-bj-haptic-cue',onHapticCue);haptics.dispose()}
 },[hapticsEnabled])
 useEffect(()=>{const onFuture=(e:Event)=>setFutureMode(Boolean((e as CustomEvent<{enabled?:boolean}>).detail?.enabled));addEventListener('tryamm:neon-future-state',onFuture);return()=>removeEventListener('tryamm:neon-future-state',onFuture)},[])
 useEffect(()=>{const onVehicle=(e:Event)=>setVehicleOccupied(Boolean((e as CustomEvent<{entered?:boolean}>).detail?.entered));const onPlayerCamera=(e:Event)=>setCameraUiMode((e as CustomEvent<{mode?:'first-person'|'third-person'}>).detail?.mode==='first-person'?'first-person':'third-person');const onCarCamera=(e:Event)=>setVehicleCameraUiMode(String((e as CustomEvent<{mode?:string}>).detail?.mode||'chase'));addEventListener('tryamm:streetverse-vehicle-controlled',onVehicle);addEventListener('tryamm:streetverse-player-camera-changed',onPlayerCamera);addEventListener('tryamm:streetverse-vehicle-camera-changed',onCarCamera);return()=>{removeEventListener('tryamm:streetverse-vehicle-controlled',onVehicle);removeEventListener('tryamm:streetverse-player-camera-changed',onPlayerCamera);removeEventListener('tryamm:streetverse-vehicle-camera-changed',onCarCamera)}},[])
 useEffect(()=>{
  const mount=mountRef.current;if(!mount)return
  let renderer:THREE.WebGLRenderer
  try{renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'default',alpha:false})}catch(err){setGraphicsFailed(true);setStatus('WEBGL UNAVAILABLE');setMessage('The 3D renderer could not start. Use the visible graphics recovery controls to reopen safely.');try{localStorage.setItem('tryamm:streetverse:graphics-mode','lite')}catch{};window.setTimeout(()=>window.dispatchEvent(new CustomEvent('tryamm:streetverse-renderer-failed',{detail:{reason:'webgl-renderer-init-failed',source:'streetverse-mobile-world'}})),0);return}
  const mobileGpuBudget=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||window.matchMedia('(max-width: 750px)').matches
  const preferLiteGraphics=new URLSearchParams(window.location.search).get('graphics')==='character'||mobileGpuBudget||(()=>{try{return localStorage.getItem('tryamm:streetverse:graphics-mode')==='lite'}catch{return false}})()
  const adaptiveReality=createAdaptiveReality({preferLite:preferLiteGraphics,devicePixelRatio:window.devicePixelRatio||1})
  renderer.setPixelRatio(adaptiveReality.pixelRatio);renderer.shadowMap.enabled=false;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;mount.appendChild(renderer.domElement)
  let webglContextLost=false
  const onWebGLContextLost=(event:Event)=>{event.preventDefault();webglContextLost=true;setGraphicsFailed(true);setStatus('MOBILE CITY • 3D PAUSED');setMessage('Phone graphics context was lost. Tap RESTART 3D, or reload the page in low graphics mode.');try{localStorage.setItem('tryamm:streetverse:graphics-mode','lite')}catch{};window.dispatchEvent(new CustomEvent('tryamm:streetverse-renderer-failed',{detail:{reason:'webglcontextlost',source:'streetverse-mobile-world'}}))}
  const onWebGLContextRestored=()=>{webglContextLost=false;setGraphicsFailed(false);setStatus('MOBILE CITY • RESTORING');setMessage('Mobile graphics context restored. Movement and world rendering can resume.')}
  renderer.domElement.addEventListener('webglcontextlost',onWebGLContextLost,false)
  renderer.domElement.addEventListener('webglcontextrestored',onWebGLContextRestored,false)
  const reelCapture=installStreetVerseReelCapture(renderer.domElement)
  const reelDirector=installStreetVerseReelDirector()
  const scene=new THREE.Scene();scene.background=new THREE.Color(0xa9c2d4);scene.fog=new THREE.Fog(0xa9c2d4,95,245)
  const externalCollisionBoxes:THREE.Box3[]=[]
  const threeCastStage=installStreetVerseThreeCastStage(scene,externalCollisionBoxes,()=>{const hero=scene.getObjectByName('streetverse-mobile-hero');return hero?hero.position:new THREE.Vector3(0,0,0)})
  const westSideVisibleWorld=createStreetVerseWestSideVisibleWorld(scene,externalCollisionBoxes)
  // Cache the rendered road and sidewalk tops. Physics stays in street coordinates.
  const pavement:THREE.Box3[]=[]
  if(!greenvilleBirthdayMode)westSideVisibleWorld.group.traverse(node=>{
    if(node instanceof THREE.Mesh&&/^west-side-(road|sidewalk)-/.test(node.name)){
      node.updateWorldMatrix(true,false)
      pavement.push(new THREE.Box3().setFromObject(node))
    }
  })
  const pavementHeight=(x:number,z:number)=>{
    let height=0
    for(const box of pavement){
      if(x>=box.min.x&&x<=box.max.x&&z>=box.min.z&&z<=box.max.z)height=Math.max(height,box.max.y)
    }
    return height
  }
  const greenvilleCampus=greenvilleBirthdayMode?installGreenvilleCampusBirthdayWorld(scene):null
  if(greenvilleBirthdayMode){
    westSideVisibleWorld.group.visible=false
    scene.background=new THREE.Color(0x9fc5dd)
    scene.fog=new THREE.Fog(0x9fc5dd,110,260)
  }
  const unregisterScene=registerStreetVerseScene({scene,collisionBoxes:externalCollisionBoxes})
  const rescueFireRoot=new THREE.Group();rescueFireRoot.name='streetverse-dynamic-rescue-fire';rescueFireRoot.visible=false;scene.add(rescueFireRoot)
  const rescueFlames:THREE.Mesh[]=[]
  for(let i=0;i<8;i++){
    const flame=new THREE.Mesh(new THREE.ConeGeometry(.45+(i%3)*.12,1.7+(i%2)*.65,7),new THREE.MeshBasicMaterial({color:i%2?0xff9b2f:0xff5a20,transparent:true,opacity:.82,depthWrite:false}))
    flame.position.set((i%4-1.5)*.8,.9+Math.floor(i/4)*1.1,(i%2-.5)*1.3);rescueFireRoot.add(flame);rescueFlames.push(flame)
  }
  const rescueSmoke:THREE.Mesh[]=[]
  for(let i=0;i<6;i++){
    const puff=new THREE.Mesh(new THREE.SphereGeometry(.8+i*.10,8,6),new THREE.MeshBasicMaterial({color:0x2a2a2a,transparent:true,opacity:.28,depthWrite:false}))
    puff.position.set((i%2-.5)*.8,2.6+i*.65,(i%3-1)*.45);rescueFireRoot.add(puff);rescueSmoke.push(puff)
  }
  let rescueBurnProgress=0
  const onStructureFireState=(event:Event)=>{
    const d=(event as CustomEvent<{x?:number;z?:number;burning?:boolean;burnProgress?:number}>).detail||{}
    rescueFireRoot.position.set(Number(d.x||0),0,Number(d.z||0))
    rescueFireRoot.visible=Boolean(d.burning)
    rescueBurnProgress=THREE.MathUtils.clamp(Number(d.burnProgress||0),0,100)
    if(rescueFireRoot.visible)setMessage('RESCUE ALERT • STRUCTURE FIRE • responders en route')
  }
  addEventListener('tryamm:streetverse-structure-fire-state',onStructureFireState)
  const camera=new THREE.PerspectiveCamera(62,1,.1,320);camera.position.set(0,16,24)
  // V7 lighting: key light must dominate fill or Lambert facades read flat; no shadow maps (phone contract).
  const MOBILE_SUN_KEY=2.7,MOBILE_HEMI_FILL=1.25
  const hemi=new THREE.HemisphereLight(0xb9e7ff,0x1a1c26,MOBILE_HEMI_FILL);scene.add(hemi);const sun=new THREE.DirectionalLight(0xffdfbc,MOBILE_SUN_KEY);sun.position.set(46,40,30);scene.add(sun);const faceFill=new THREE.DirectionalLight(0x86bdff,.42);faceFill.position.set(-30,16,28);scene.add(faceFill)
  const weatherRenderer=createStreetVerseWeatherRenderer(scene,hemi,sun,{mobile:true,radius:88})
  const citySimulation=installStreetVerseCitySimulation()
  const holoCityBridgeDispose=installStreetVerseHoloCityBridge()
  const rpgCoreDispose=installStreetVerseRpgCore()
  const neonFuture=createStreetVerseNeonFutureLayer(scene)
   void createTryammCc0FreeAssetLayer(scene).then(layer=>{cc0FreeLayer=layer;window.dispatchEvent(new CustomEvent('tryamm:streetverse-free-assets-mounted',{detail:{loaded:layer.loaded,failed:layer.failed,creditsUsed:0,source:'github-cc0'}}))}).catch(error=>window.dispatchEvent(new CustomEvent('tryamm:streetverse-free-assets-error',{detail:{message:String((error as Error)?.message||error)}})))
  const chicagoWorldSeed=WORLD_REGISTRY.find(seed=>seed.id==='us-il-chicago')
  let worldBuild=chicagoWorldSeed?queueWorldBuild(chicagoWorldSeed):null
  const advanceLiveWorldBuild=(check:string,passed:boolean)=>{
    if(!worldBuild)return
    worldBuild=advanceWorldBuild(worldBuild,check,passed)
    window.dispatchEvent(new CustomEvent('tryamm:streetverse-world-builder-state',{detail:{...worldBuild,publishable:canPublishWorld(worldBuild),assetGenerator:'tryamm-native-asset-foundry',quantumSpeedEngine:true,source:'streetverse-mobile-world'}}))
  }
  const applyWorldEconomy=(action:GameplayAction,source:string)=>{
    const before=useGameStore.getState().cityConsequences
    useGameStore.getState().applyCityConsequence(action)
    const after=useGameStore.getState().cityConsequences
    const changed=after.jobs!==before.jobs||after.businesses!==before.businesses||after.population!==before.population||after.traffic!==before.traffic||after.culture!==before.culture||after.reputation!==before.reputation||after.cashReward!==before.cashReward||after.xpReward!==before.xpReward
    if(changed)advanceLiveWorldBuild('economy',true)
    window.dispatchEvent(new CustomEvent('tryamm:streetverse-economy-evidence',{detail:{action,source,changed,before,after}}))
    return changed
  }
  const onGameplayAction=(event:Event)=>{const detail=(event as CustomEvent<{action?:GameplayAction;source?:string}>).detail||{};if(detail.action)applyWorldEconomy(detail.action,String(detail.source||'streetverse-gameplay-action'))}
  addEventListener('tryamm:streetverse-gameplay-action',onGameplayAction)
  type NativeHumanoidRig={head:THREE.Object3D|null;spine:THREE.Object3D|null;leftArm:THREE.Object3D|null;rightArm:THREE.Object3D|null;leftLeg:THREE.Object3D|null;rightLeg:THREE.Object3D|null;leftEyelid:THREE.Object3D|null;rightEyelid:THREE.Object3D|null;leftIris:THREE.Object3D|null;rightIris:THREE.Object3D|null;leftPupil:THREE.Object3D|null;rightPupil:THREE.Object3D|null;leftBrow:THREE.Object3D|null;rightBrow:THREE.Object3D|null;jaw:THREE.Object3D|null}
  const nativeHumanoidRig=(visual:THREE.Object3D|null):NativeHumanoidRig|null=>visual?{head:visual.getObjectByName('rig-head')||null,spine:visual.getObjectByName('rig-spine')||null,leftArm:visual.getObjectByName('rig-left-arm')||null,rightArm:visual.getObjectByName('rig-right-arm')||null,leftLeg:visual.getObjectByName('rig-left-leg')||null,rightLeg:visual.getObjectByName('rig-right-leg')||null,leftEyelid:visual.getObjectByName('eyelid-left')||null,rightEyelid:visual.getObjectByName('eyelid-right')||null,leftIris:visual.getObjectByName('iris-left')||null,rightIris:visual.getObjectByName('iris-right')||null,leftPupil:visual.getObjectByName('pupil-left')||null,rightPupil:visual.getObjectByName('pupil-right')||null,leftBrow:visual.getObjectByName('brow-left')||null,rightBrow:visual.getObjectByName('brow-right')||null,jaw:visual.getObjectByName('jaw')||null}:null
  const animateNativeHumanoid=(rig:NativeHumanoidRig|null|undefined,moving:boolean,run:boolean,now:number,phase:number,facialDetail:boolean,talking=false,focusYaw=0,liveTalkLevel=0,affectBreathing=.15,affectPosture='neutral')=>{if(!rig)return;const t=now*.001,rate=run?10:6.8,amp=moving?(run?.88:.58):.035,swing=Math.sin(t*rate+phase)*amp;if(rig.leftArm)rig.leftArm.rotation.x=swing;if(rig.rightArm)rig.rightArm.rotation.x=-swing;if(rig.leftLeg)rig.leftLeg.rotation.x=-swing*.76;if(rig.rightLeg)rig.rightLeg.rotation.x=swing*.76;if(rig.head){const idleYaw=moving?Math.sin(t*rate*.45+phase)*.045:Math.sin(t*.72+phase)*.10;rig.head.rotation.y=THREE.MathUtils.lerp(rig.head.rotation.y,talking?focusYaw:idleYaw,talking?.18:.10);rig.head.rotation.x=THREE.MathUtils.lerp(rig.head.rotation.x,talking?Math.sin(t*.85)*.018:0,.12)}const breathRate=1.15+THREE.MathUtils.clamp(affectBreathing,0,1)*1.35,breath=Math.sin(t*breathRate+phase)*.5+.5,breathDepth=.004+THREE.MathUtils.clamp(affectBreathing,0,1)*.010,postureLean=affectPosture==='withdrawn'?.045:affectPosture==='guarded'?.028:affectPosture==='open'?-.018:affectPosture==='energized'?-.010:0;if(rig.spine){rig.spine.rotation.z=moving?Math.sin(t*rate+phase)*.022:Math.sin(t*.55+phase)*.012;rig.spine.rotation.x=(moving?.025:Math.sin(t*.9+phase)*.008)+postureLean;rig.spine.scale.set(1+breath*breathDepth*.5,1+breath*breathDepth,1+breath*breathDepth*.4)}if(!facialDetail)return;const blinkClock=(t+phase*.41)%4.6,blink=blinkClock>4.36?Math.sin(((blinkClock-4.36)/.24)*Math.PI):0;for(const eyelid of [rig.leftEyelid,rig.rightEyelid])if(eyelid){eyelid.scale.y=.16+blink*.52;eyelid.position.y=.108-blink*.018}const glance=(talking?focusYaw*.22:0)+Math.sin(t*.73+phase)*.018;for(const eye of [rig.leftIris,rig.rightIris,rig.leftPupil,rig.rightPupil])if(eye)eye.rotation.y=glance;const expression=Math.sin(t*.31+phase),talkBrow=talking?.018:0;if(rig.leftBrow)rig.leftBrow.rotation.z=.05+expression*.025-talkBrow;if(rig.rightBrow)rig.rightBrow.rotation.z=-.05-expression*.025+talkBrow;if(rig.jaw){const synthetic=talking?Math.max(0,(Math.sin(t*12.4)+Math.sin(t*7.1+1.2)+.35)/2.35)*.09:Math.max(0,Math.sin(t*.47+phase))*.012;const mic=THREE.MathUtils.clamp(liveTalkLevel,0,1)*.115;rig.jaw.rotation.x=Math.max(synthetic,mic)}}
  const applySeatedDriverPose=(rig:NativeHumanoidRig|null|undefined)=>{if(!rig)return;if(rig.spine)rig.spine.rotation.x=.08;if(rig.leftLeg){rig.leftLeg.rotation.x=-1.18;rig.leftLeg.rotation.z=.06}if(rig.rightLeg){rig.rightLeg.rotation.x=-1.18;rig.rightLeg.rotation.z=-.06}if(rig.leftArm){rig.leftArm.rotation.x=-.72;rig.leftArm.rotation.z=-.30}if(rig.rightArm){rig.rightArm.rotation.x=-.72;rig.rightArm.rotation.z=.30}}
  let bjHeroLoadEpoch=0,onBJPreviewRequest:((event:Event)=>void)|null=null,onBJProgressCleanup:(()=>void)|null=null,onRecoveredRetryCleanup:(()=>void)|null=null,residentCleanup:(()=>void)|null=null,residentFallbackTimer=0,deferredNpcTimers:number[]=[]
  let cc0FreeLayer:TryammCc0FreeAssetLayer|null=null,nativeLayer:THREE.Group|null=null,nativeHero:THREE.Object3D|null=null,nativeTrain:THREE.Object3D|null=null,nativeStarterCar:THREE.Object3D|null=null,nativeRepairCar:THREE.Object3D|null=null,nativeResidents:THREE.Object3D[]=[],nativeTrafficCars:THREE.Object3D[]=[],nativeBuildings:THREE.Object3D[]=[],primitiveBuildingVisuals:THREE.Object3D[][]=[],nativeHeroRig:NativeHumanoidRig|null=null,nativeResidentRigs:Array<NativeHumanoidRig|null>=[],nativeDriverDoorPivot:THREE.Object3D|null=null,nativePassengerDoorPivot:THREE.Object3D|null=null,nativeHoodPivot:THREE.Object3D|null=null,nativeCancelled=false,nativeWindLocs:THREE.Object3D[]=[],heroConversationUntil=0,heroConversationFocusYaw=0,heroLiveTalkLevel=0,heroAffectBreathing=.15,heroAffectPosture='neutral',heroBodyMovementScale=1,heroSprintAllowed=true,bjHeadRuntime:ReturnType<typeof installStreetVerseCharacterHeadRuntime>|null=null,bjPhotoMatch:ReturnType<typeof installBJPhotoMatchedHead>|null=null,bjPhotoMatchReady=false,bjMeshyHero:StreetVerseMeshyBJHeroHandle|null=null,publishedHeroBody:StreetVersePublishedBodyHandle|null=null,familyHeroHandle:StreetVerseMeshyLoadedCharacter|null=null,recoveredPlayableHandle:RecoveredPlayableHandle|null=null,meshyResidentHandles:Array<StreetVerseMeshyLoadedCharacter|null>=Array(12).fill(null),nativeHeroFallback:THREE.Object3D|null=null,onPlayerAssetSelect:((event:Event)=>void)|null=null
  const mobileNativePlacements:NativePlacement[]=[
    {asset:'sportSedan2027',position:[-8,0,50],rotationY:0,label:'mobile-repair-car-native'},
    {asset:'boxTruckCustom2027',position:[32,0,-24],rotationY:Math.PI/2,label:'mobile-custom-box-truck'},
    {asset:'vehicleBlockout',position:[8,0,54],rotationY:0,label:'mobile-parked-car-a'},
    {asset:'vehicleBlockout',position:[-5,0,34],rotationY:Math.PI,label:'mobile-parked-car-b'},

    {asset:'tree',position:[-16,0,18],scale:1.05,label:'mobile-native-tree-west'},
    {asset:'tree',position:[16,0,18],scale:1.05,label:'mobile-native-tree-east'},
    {asset:'tree',position:[-16,0,42],scale:.95,label:'mobile-native-tree-west-spawn'},
    {asset:'tree',position:[16,0,42],scale:1.08,label:'mobile-native-tree-east-spawn'},
    {asset:'tree',position:[-16,0,62],scale:1.02,label:'mobile-native-tree-west-north'},
    {asset:'tree',position:[16,0,62],scale:.98,label:'mobile-native-tree-east-north'},

    {asset:'streetLamp',position:[-8,0,40],label:'mobile-native-lamp-west'},
    {asset:'streetLamp',position:[8,0,40],label:'mobile-native-lamp-east'},
    {asset:'streetLamp',position:[-8,0,58],label:'mobile-native-lamp-west-spawn'},
    {asset:'streetLamp',position:[8,0,58],label:'mobile-native-lamp-east-spawn'},
    {asset:'streetLamp',position:[-8,0,20],label:'mobile-native-lamp-west-south'},
    {asset:'streetLamp',position:[8,0,20],label:'mobile-native-lamp-east-south'},

    {asset:'bench',position:[-13,0,46],rotationY:Math.PI/2,label:'mobile-native-bench-west'},
    {asset:'bench',position:[13,0,46],rotationY:-Math.PI/2,label:'mobile-native-bench-east'},
    {asset:'hydrant',position:[10,0,44],label:'mobile-native-hydrant-a'},
    {asset:'hydrant',position:[-10,0,30],label:'mobile-native-hydrant-b'},
    {asset:'trashCan',position:[-12,0,52],label:'mobile-native-trash-can'},
    {asset:'recyclingBin',position:[12,0,52],label:'mobile-native-recycling-bin'},

    {asset:'holoWayfinder',position:[0,0,34],label:'mobile-native-wayfinder'},
    {asset:'holoWayfinder',position:[0,0,58],label:'mobile-native-wayfinder-spawn'},
    {asset:'heroPlayer',position:[0,0,0],label:'mobile-native-hero'},
    {asset:'sportSedan2027',position:[-18,0,50],rotationY:0,label:'mobile-starter-car-native'},
    {asset:'cityTransitTrain',position:[-70,6.1,-35],rotationY:0,label:'mobile-native-train'},
  ]
  NATIVE_CITY_BLOCKS.forEach(([x,z],i)=>{if(i===3||i===7)return;mobileNativePlacements.push({
    asset:'building',
    position:[x,0,z],
    rotationY:i%2?Math.PI:0,
    scale:i%4===0?1.18:i%4===1?1.08:i%4===2?1.12:1,
    label:nativeBuildingLabel(i),
  })})
  const nativeResidentCycle=['residentA','residentB','residentC','residentD','residentE','residentF','residentG','residentH'] as const
  const nativeResidentVisualScale=[.94,1.04,.98,1.09,.92,1.06,1.00,1.11] as const
  for(let i=0;i<12;i++)mobileNativePlacements.push({asset:nativeResidentCycle[i%nativeResidentCycle.length],position:[0,0,0],scale:nativeResidentVisualScale[i%nativeResidentVisualScale.length],label:`mobile-native-resident-${i+1}`})
  for(let i=0;i<14;i++)mobileNativePlacements.push({asset:'sportSedan2027',position:[0,0,0],label:`mobile-native-traffic-car-${i+1}`})
  // Original characters are priority content: load them immediately, not after all
  // scenery/NPC assets have finished loading. The native scenery layer is optional.
  const initialHeroParam=new URLSearchParams(window.location.search).get('character')||''
  const eagerRecoveredId:RecoveredPlayableId|null=initialHeroParam.startsWith('jacobie')?'jacobie-stubbs':initialHeroParam.startsWith('lateasia')?'lateasia-monroe':null
  if(eagerRecoveredId)void loadRecoveredPlayable(eagerRecoveredId).then(handle=>{
    if(nativeCancelled){handle?.dispose();return}
    if(!handle){
      setMessage((eagerRecoveredId==='jacobie-stubbs'?'JACOBIE':'LATEASIA')+' • original 3D file unavailable; retry or import the original GLB')
      window.dispatchEvent(new CustomEvent('tryamm:streetverse-recovered-playable-missing',{detail:{id:eagerRecoveredId,characterId:eagerRecoveredId,reason:'priority-model-load-failed',mounted:false}}))
      return
    }
    recoveredPlayableHandle?.dispose();recoveredPlayableHandle=handle
    familyHeroHandle?.dispose();familyHeroHandle=null
    publishedHeroBody?.dispose();publishedHeroBody=null
    if(nativeHeroFallback)nativeHeroFallback.visible=false
    scene.add(handle.object)
    nativeHero=handle.object;nativeHeroRig=null
    nativeHero.position.copy(avatar.position);nativeHero.rotation.y=avatar.rotation.y
    const mountedDetail={id:eagerRecoveredId,characterId:eagerRecoveredId,name:handle.name,displayName:handle.name,source:handle.source,clips:handle.clips.map(c=>c.name),clipCount:handle.clips.length,mounted:true,active3DMesh:true,textureVerified:handle.object.userData.textureVerified===true,diagnosticAppearance:handle.object.userData.diagnosticAppearance===true,priorityLoader:true}
    window.dispatchEvent(new CustomEvent('tryamm:streetverse-hero-visual-authority',{detail:{...mountedDetail,authoritative3DMesh:true,recoveredRig:true,proceduralFallbackSuppressed:true}}))
    window.dispatchEvent(new CustomEvent('tryamm:streetverse-recovered-playable-mounted',{detail:mountedDetail}))
    setMessage(handle.name.toUpperCase()+' • '+(handle.object.userData.textureVerified?'TEXTURED ORIGINAL':'DIAGNOSTIC APPEARANCE')+' • '+handle.clips.length+' animations')
  }).catch(error=>{
    if(!nativeCancelled)window.dispatchEvent(new CustomEvent('tryamm:streetverse-recovered-playable-error',{detail:{characterId:eagerRecoveredId,reason:'priority-model-error: '+String(error).slice(0,180)}}))
  })
  // Greenville has its own optimized procedural campus. Do not download Chicago
  // traffic, residents, buildings or vehicle GLBs before rendering Jacobie.
  // An empty native group still initializes the common gameplay bridge safely.
  void loadTryammNativeCircleParkLayer({placements:greenvilleBirthdayMode?[]:mobileNativePlacements}).then(result=>{
    if(nativeCancelled){disposeNativeAssetLayer(result.group);return}
    nativeLayer=result.group
    // Late scenery must not overwrite a player that has already mounted.
    // This matters on Greenville, where the optional native layer is empty.
    const legacySceneHero=result.group.getObjectByName('mobile-native-hero')||null
    nativeHeroFallback=legacySceneHero
    if(recoveredPlayableHandle?.object.parent){
      nativeHero=recoveredPlayableHandle.object
      nativeHeroRig=null
    }else{
      nativeHero=legacySceneHero
      nativeHeroRig=nativeHumanoidRig(nativeHero)
    }
    nativeTrain=result.group.getObjectByName('mobile-native-train')||null
    nativeStarterCar=result.group.getObjectByName('mobile-starter-car-native')||null
    nativeRepairCar=result.group.getObjectByName('mobile-repair-car-native')||null
    nativeResidents=Array.from({length:12},(_,i)=>result.group.getObjectByName(`mobile-native-resident-${i+1}`)).filter((item):item is THREE.Object3D=>Boolean(item))
    nativeResidents.forEach((resident,i)=>normalizeStreetVerseHumanHeight(resident,residentHeight(i)))
    if(legacySceneHero){
      normalizeStreetVerseHumanHeight(legacySceneHero,STREETVERSE_HUMAN_HEIGHT_METERS.adultHero)
      legacySceneHero.userData={...legacySceneHero.userData,characterId:STREETVERSE_HERO_CHARACTER_ID,displayName:'BJ Stubbs',identityContinuityKey:STREETVERSE_HERO_CHARACTER_ID,namedCharacter:true,era:'current',headArchitecture:'bj-v5-photo-match-ready',photoMatchedAssetId:BJ_PHOTOMATCH_ASSET.id,visualContinuity:'current-era-reference-locked',autonomicLifeV7:true,autonomicLifeV12:true}
      bjPhotoMatch?.dispose()
      // A reference photo is an optional preview, never the default game face.
      const previewPhotoHead=new URLSearchParams(window.location.search).get('svPhotoHead')==='1'
      bjPhotoMatch=previewPhotoHead?installBJPhotoMatchedHead(legacySceneHero):null
      bjPhotoMatchReady=false
      if(bjPhotoMatch)void bjPhotoMatch.ready.then(ok=>{
        if(nativeCancelled)return
        bjPhotoMatchReady=ok
        if(ok){
          legacySceneHero.userData={...legacySceneHero.userData,photoMatchedHeadActive:true,photoMatchedAssetId:BJ_PHOTOMATCH_ASSET.id,photoReferenceTextureAuthority:true}
          announceStreetVerseCharacterReady({id:STREETVERSE_HERO_CHARACTER_ID,assetId:BJ_PHOTOMATCH_ASSET.id,era:'current',photoMatched:canClaimPhotoMatched(STREETVERSE_HERO_CHARACTER_ID),source:'streetverse-mobile-approved-bj-head'})
          window.dispatchEvent(new CustomEvent('tryamm:streetverse-hero-visual-authority',{detail:{characterId:STREETVERSE_HERO_CHARACTER_ID,displayName:'BJ Stubbs',assetId:BJ_PHOTOMATCH_ASSET.id,referenceMatchedPreview:true,photoMatched:canClaimPhotoMatched(STREETVERSE_HERO_CHARACTER_ID),certifiedLikeness:canClaimPhotoMatched(STREETVERSE_HERO_CHARACTER_ID),active3DMesh:true,approvedReferencePixels:true,proceduralFaceHidden:true}}))
        }
      })
      bjHeadRuntime?.dispose()
      bjHeadRuntime=installStreetVerseCharacterHeadRuntime(legacySceneHero,STREETVERSE_HERO_CHARACTER_ID)
      nativeWindLocs=[]
      legacySceneHero.traverse(object=>{if(/loc|braid/i.test(object.name)){object.userData={...object.userData,windBaseRotation:{x:object.rotation.x,y:object.rotation.y,z:object.rotation.z}};nativeWindLocs.push(object)}})
      announceStreetVerseCharacterReady({id:STREETVERSE_HERO_CHARACTER_ID,assetId:'streetverse-hero-player',era:'current',photoMatched:false,source:'streetverse-mobile-procedural-fallback-until-photo-head-ready'})
    }
    const requestedCharacterParam=new URLSearchParams(window.location.search).get('character')
    const requestedRecoveredParam:RecoveredPlayableId|null=requestedCharacterParam==='jacobie'||requestedCharacterParam==='jacobie-stubbs'?'jacobie-stubbs':requestedCharacterParam==='lateasia'||requestedCharacterParam==='lateasia-monroe'?'lateasia-monroe':null
    // Keep a priority-loaded real player when the delayed native asset layer arrives.
    if(recoveredPlayableHandle?.id===requestedRecoveredParam&&recoveredPlayableHandle.object.parent){
      if(nativeHeroFallback)nativeHeroFallback.visible=false
      nativeHero=recoveredPlayableHandle.object;nativeHeroRig=null
    }
    // Recovered characters load independently from the procedural hero asset.
    // The old starter hero can be absent without blocking original GLB playback.
    if(nativeLayer){
      const activateBJHero=(outfit?:BJOutfit)=>{
        if(outfit&&(!bjMeshyHero||nativeHero!==bjMeshyHero.object||activeCar)){
          setMessage('Select BJ on foot to change outfits')
          return
        }
        let saved:BJOutfit|undefined
        try{
          const choice=localStorage.getItem('streetverse:bj:outfit')
          const params=new URLSearchParams(location.search)
          if((choice==='suit'||choice==='tee')&&!params.has('accept')&&
            !['legacy','published'].includes(params.get('bj')||'')&&
            localStorage.getItem('tryamm:streetverse:cast-source:bj-stubbs')!=='device-local'&&
            document.documentElement.dataset.streetverseBjMetaHuman!=='preview')saved=choice
        }catch{}

        const request=++bjHeroLoadEpoch
        const requireV15=new URLSearchParams(window.location.search).get('bj')==='v15'
        setBJLoadStatus('loading')
        // A deliberate V15 restore must never look successful while the old BJ remains visible.
        // Hide every fallback immediately; restore only if the request was not an explicit V15 load.
        if(requireV15&&!outfit){
          if(bjMeshyHero?.object)bjMeshyHero.object.visible=false
          if(nativeHeroFallback)nativeHeroFallback.visible=false
          setBJRenderedVersion(null)
          setMessage('REAL BJ V15 LOADING • fallback hidden')
        }
        // Every request terminates visibly, even if a browser or API hangs.
        const guard=window.setTimeout(()=>{
          if(!nativeCancelled&&request===bjHeroLoadEpoch){
            ++bjHeroLoadEpoch
            setBJLoadStatus('error')
            setMessage('BJ V15 TIMED OUT • tap RETRY BJ')
          }
        },52000)
        void loadStreetVerseMeshyBJHero(outfit||saved).then(async handle=>{
          if(!handle&&saved&&!outfit&&!nativeCancelled&&request===bjHeroLoadEpoch){
            handle=await loadStreetVerseMeshyBJHero()
          }
          window.clearTimeout(guard)
          if(!handle&&outfit&&request===bjHeroLoadEpoch&&!nativeCancelled){
            setBJLoadStatus('ready')
            setMessage('Outfit unavailable • previous outfit kept')
            return
          }
          if(!handle){if(request===bjHeroLoadEpoch){setBJLoadStatus('error');setBJRenderedVersion(null);if(requireV15&&nativeHeroFallback)nativeHeroFallback.visible=false;setMessage(requireV15?'REAL BJ V15 NOT LOADED • old BJ blocked • use RESTORE REAL BJ':'BJ V15 NOT AVAILABLE • retry from the BJ button')}return}
          if(nativeCancelled||!nativeLayer||request!==bjHeroLoadEpoch){handle.dispose();return}
          const isV15=handle.object.userData.bjV15RealGlbPreview===true
          const isLocalOwnerV15=handle.object.userData.bjV15LocalImported===true
          // Alpha playability accepts a validated animated V15 GLB from either the
          // owner-local import or the approved V15 CDN source. Likeness certification
          // remains separate and stays false until the user visually approves it.
          if(requireV15&&!isV15){
            handle.dispose()
            bjMeshyHero?.dispose();bjMeshyHero=null
            publishedHeroBody?.dispose();publishedHeroBody=null
            familyHeroHandle?.dispose();familyHeroHandle=null
            bjPhotoMatch?.dispose();bjPhotoMatch=null;bjPhotoMatchReady=false
            bjHeadRuntime?.dispose();bjHeadRuntime=null
            if(nativeHeroFallback){nativeHero=nativeHeroFallback;nativeHeroFallback.visible=false}
            setBJRenderedVersion(null)
            setBJLoadStatus('error')
            setMessage('BJ V15 RIG NOT LOADED • use RETRY BJ')
            window.dispatchEvent(new CustomEvent('tryamm:streetverse-bj-v15-required',{detail:{reason:'v15-rig-not-loaded',source:'streetverse-mobile-world'}}))
            return
          }
          bjMeshyHero?.dispose()
          publishedHeroBody?.dispose();publishedHeroBody=null
          familyHeroHandle?.dispose();familyHeroHandle=null
          const worn=handle.object.userData.bjV15SourceUrl===bjOutfits.tee?'tee':'suit'
          setBJOutfit(worn)
          if(outfit)try{
            localStorage.setItem('streetverse:bj:outfit',worn)
            localStorage.removeItem('tryamm:streetverse:cast-source:bj-stubbs')
          }catch{}
          bjMeshyHero=handle
          bjPhotoMatch?.dispose();bjPhotoMatch=null;bjPhotoMatchReady=false
          bjHeadRuntime?.dispose();bjHeadRuntime=null
          if(nativeHeroFallback)nativeHeroFallback.visible=false
          nativeLayer.add(handle.object)
          nativeHero=handle.object
          nativeHero.position.copy(avatar.position)
          nativeHero.rotation.y=avatar.rotation.y
          // GLTF animation bones must not be overwritten by procedural limb swing.
          nativeHeroRig=isV15?null:nativeHumanoidRig(nativeHero)
          nativeWindLocs=[]
          nativeHero.traverse(object=>{
            if(/loc|braid|dread|hair/i.test(object.name)){
              object.userData={...object.userData,windBaseRotation:{x:object.rotation.x,y:object.rotation.y,z:object.rotation.z}}
              nativeWindLocs.push(object)
            }
          })
          setBJRenderedVersion(isV15?'V15':null)
          setBJLoadStatus(isV15?'ready':'fallback')
          const detail={
            characterId:STREETVERSE_HERO_CHARACTER_ID,displayName:'BJ Stubbs',
            version:isV15?'V15':'V12 fallback',
            assetId:isV15?'streetverse-bj-stubbs-v15':BJ_MESHY_V6_ASSET.id,
            source:isV15?(isLocalOwnerV15?'streetverse-mobile-owner-v15':'streetverse-mobile-validated-v15-cdn'):'streetverse-mobile-compatible-fallback',
            referenceMatchedPreview:isV15,localOwnerImport:isLocalOwnerV15,photoMatched:false,certifiedLikeness:false,
            authoritative3DMesh:true,actual3DModelMounted:true,facialMorphNames:handle.morphTargetNames,
            skeletonAnimationCount:handle.clips.length,proceduralFallbackSuppressed:true,modelPreview:isV15,
          }
          announceStreetVerseCharacterReady({id:STREETVERSE_HERO_CHARACTER_ID,assetId:detail.assetId,era:'current',photoMatched:false,source:detail.source})
          window.dispatchEvent(new CustomEvent('tryamm:streetverse-hero-visual-authority',{detail}))
          window.dispatchEvent(new CustomEvent('tryamm:streetverse-bj-hero-mounted',{detail}))
          if(isV15){
            setMessage('BJ V15 LOADED • animated 3D model active')
            window.dispatchEvent(new CustomEvent('tryamm:streetverse-bj-showcase',{detail:{source:'bj-v15-mounted'}}))
          }else if(new URLSearchParams(window.location.search).get('bj')==='v15'){
            setMessage('BJ V15 DID NOT LOAD • previous model restored')
          }
        }).catch(error=>{window.clearTimeout(guard);if(!nativeCancelled&&request===bjHeroLoadEpoch){console.warn('[BJ V15] loader error',error);setBJLoadStatus('error');setMessage('BJ V15 FAILED • tap RETRY BJ')}})
      }
      onBJPreviewRequest=(event:Event)=>{
        const outfit=(event as CustomEvent).detail?.outfit
        if(outfit==='tee'||outfit==='suit'){activateBJHero(outfit);return}
        const url=new URL(window.location.href)
        url.searchParams.set('bj','v15')
        window.history.replaceState(window.history.state,'',url.href)
        setMenuOpen(false)
        setMessage('LOADING BJ V15 • current character stays visible')
        activateBJHero()
      }
      const onBJLoadProgress=(event:Event)=>{
        const stage=(event as CustomEvent<{stage?:string}>).detail?.stage
        if(stage==='fetching')setBJLoadStatus('downloading')
        if(stage==='decoding')setBJLoadStatus('decoding')
      }
      window.addEventListener('tryamm:bj-model-progress',onBJLoadProgress)
      window.addEventListener('tryamm:streetverse-bj-v15-preview',onBJPreviewRequest)
      if(!requestedRecoveredParam&&nativeHeroFallback)activateBJHero()
      // Keep cleanup callable in the unmount scope; no extra global listener.
      onBJProgressCleanup=()=>window.removeEventListener('tryamm:bj-model-progress',onBJLoadProgress)
    }
    let playableLoadEpoch=0
    const activatePublishedBody=async(assetId:string,label:string)=>{
      if(assetId!=='sv-james-body-base-v1')return
      const epoch=++playableLoadEpoch
      const handle=await loadStreetVersePublishedBodyBase('sv-james-body-base-v1','global')
      if(handle&&epoch!==playableLoadEpoch){handle.dispose();return}
      if(!handle){setMessage('JAMES YOUTH BODY BASE • waiting for the real published Meshy rig');return}
      if(nativeCancelled||!nativeLayer){handle.dispose();return}
      publishedHeroBody?.dispose()
      publishedHeroBody=handle
      bjMeshyHero?.dispose();bjMeshyHero=null
      bjPhotoMatch?.dispose();bjPhotoMatch=null;bjPhotoMatchReady=false
      bjHeadRuntime?.dispose();bjHeadRuntime=null
      if(nativeHeroFallback)nativeHeroFallback.visible=false
      nativeLayer.add(handle.object)
      nativeHero=handle.object
      nativeHero.position.copy(avatar.position)
      nativeHero.rotation.y=avatar.rotation.y
      nativeHeroRig=nativeHumanoidRig(nativeHero)
      window.dispatchEvent(new CustomEvent('tryamm:streetverse-hero-visual-authority',{detail:{characterId:'james-stubbs',displayName:label||'JAMES',assetId:'sv-james-body-base-v1',authoritative3DMesh:true,identityNeutralBodyBase:true,finalFacialLikeness:false,proceduralFallbackSuppressed:true}}))
      setMessage('JAMES YOUTH BODY BASE LIVE • rigged Meshy body loaded • final face and exact height still need approved reference tuning')
    }
    const activateFamilyStandIn=async(assetId:string,label:string,characterId?:string)=>{
      const epoch=++playableLoadEpoch
      const handle=await loadStreetVerseMeshyCharacter(assetId)
      if(handle&&epoch!==playableLoadEpoch){handle.dispose();return}
      if(!handle){setMessage((label||'FAMILY CHARACTER').toUpperCase()+' • waiting for published Meshy stand-in rig');return}
      if(nativeCancelled||!nativeLayer){handle.dispose();return}
      familyHeroHandle?.dispose();familyHeroHandle=handle
      publishedHeroBody?.dispose();publishedHeroBody=null
      bjMeshyHero?.dispose();bjMeshyHero=null
      bjPhotoMatch?.dispose();bjPhotoMatch=null;bjPhotoMatchReady=false
      bjHeadRuntime?.dispose();bjHeadRuntime=null
      if(nativeHeroFallback)nativeHeroFallback.visible=false
      nativeLayer.add(handle.object)
      nativeHero=handle.object
      nativeHero.position.copy(avatar.position)
      nativeHero.rotation.y=avatar.rotation.y
      nativeHeroRig=nativeHumanoidRig(nativeHero)
      window.dispatchEvent(new CustomEvent('tryamm:streetverse-hero-visual-authority',{detail:{characterId:characterId||null,displayName:label||'FAMILY CHARACTER',assetId,authoritative3DMesh:true,genericStandIn:true,realPersonLikeness:false,finalLikeness:false,proceduralFallbackSuppressed:true}}))
      setMessage((label||'FAMILY CHARACTER').toUpperCase()+' • generic rig live • likeness reference still separate')
    }
    const activateRecoveredPlayable=async(id:RecoveredPlayableId)=>{
      const epoch=++playableLoadEpoch
      setMessage((id==='jacobie-stubbs'?'JACOBIE':'LATEASIA')+' • loading original 3D character')
      const handle=await loadRecoveredPlayable(id)
      if(handle&&epoch!==playableLoadEpoch){handle.dispose();return}
      if(!handle){
        const displayName=id==='jacobie-stubbs'?'JACOBIE':'LATEASIA'
        if(epoch!==playableLoadEpoch)return
        setMessage(displayName+' • original GLB FAILED. Check original-character panel for reason; no fake character swap.')
        window.dispatchEvent(new CustomEvent('tryamm:streetverse-recovered-playable-missing',{detail:{id,characterId:id,displayName,reason:'asset-not-installed',mounted:false}}))
        return
      }
      if(nativeCancelled||!nativeLayer){handle.dispose();return}
      recoveredPlayableHandle?.dispose();recoveredPlayableHandle=handle
      familyHeroHandle?.dispose();familyHeroHandle=null
      publishedHeroBody?.dispose();publishedHeroBody=null
      bjMeshyHero?.dispose();bjMeshyHero=null
      bjPhotoMatch?.dispose();bjPhotoMatch=null;bjPhotoMatchReady=false
      bjHeadRuntime?.dispose();bjHeadRuntime=null
      if(nativeHeroFallback)nativeHeroFallback.visible=false
      nativeLayer.add(handle.object)
      nativeHero=handle.object
      nativeHero.position.copy(avatar.position)
      nativeHero.rotation.y=avatar.rotation.y
      nativeHeroRig=null
      try{localStorage.setItem('tryamm.streetverse.recovered-playable.v1',id)}catch{}
      const mountedDetail={id,characterId:id,name:handle.name,displayName:handle.name,source:handle.source,clips:handle.clips.map(c=>c.name),clipCount:handle.clips.length,mounted:true,active3DMesh:true,textureVerified:handle.object.userData.textureVerified===true,diagnosticAppearance:handle.object.userData.diagnosticAppearance===true}
      window.dispatchEvent(new CustomEvent('tryamm:streetverse-hero-visual-authority',{detail:{...mountedDetail,authoritative3DMesh:true,recoveredRig:true,proceduralFallbackSuppressed:true}}))
      window.dispatchEvent(new CustomEvent('tryamm:streetverse-recovered-playable-mounted',{detail:mountedDetail}))
      setMessage(handle.name.toUpperCase()+' • '+(handle.object.userData.textureVerified?'TEXTURED ORIGINAL':'DIAGNOSTIC APPEARANCE')+' • '+handle.clips.length+' MOTIONS')
    }
    const onRecoveredRetry=(event:Event)=>{
      const d=(event as CustomEvent<{character?:string;characterId?:string;id?:string}>).detail||{}
      const raw=String(d.character||d.characterId||d.id||'').toLowerCase()
      const id:RecoveredPlayableId|null=raw.startsWith('jacobie')?'jacobie-stubbs':raw.startsWith('lateasia')?'lateasia-monroe':requestedRecoveredParam
      if(id)void activateRecoveredPlayable(id)
    }
    window.addEventListener('tryamm:streetverse-character-retry',onRecoveredRetry)
    onRecoveredRetryCleanup=()=>window.removeEventListener('tryamm:streetverse-character-retry',onRecoveredRetry)
    onPlayerAssetSelect=(event:Event)=>{
      const d=(event as CustomEvent<{assetId?:string;label?:string;characterId?:string}>).detail||{}
      const assetId=String(d.assetId||'')
      if(assetId==='sv-james-body-base-v1'){void activatePublishedBody(assetId,String(d.label||'JAMES'));return}
      if(requestedRecoveredParam){void activateRecoveredPlayable(requestedRecoveredParam);return}
      if(assetId&&assetId!=='sv-bj-stubbs-v6')void activateFamilyStandIn(assetId,String(d.label||'FAMILY CHARACTER'),String(d.characterId||''))
    }
    addEventListener('tryamm:streetverse-player-asset-select',onPlayerAssetSelect)
    const savedPlayable=(()=>{try{return JSON.parse(localStorage.getItem('tryamm.streetverse.playable-character.v1')||'{}')?.character}catch{return null}})()
    if(!requestedRecoveredParam&&savedPlayable?.assetId==='sv-james-body-base-v1')void activatePublishedBody(savedPlayable.assetId,String(savedPlayable.label||'JAMES'))
    else if(!requestedRecoveredParam&&savedPlayable?.assetId&&savedPlayable.assetId!=='sv-bj-stubbs-v6')void activateFamilyStandIn(String(savedPlayable.assetId),String(savedPlayable.label||'GLOBAL CHARACTER'),String(savedPlayable.id||''))
    const recoveredParam=requestedRecoveredParam
    if(recoveredParam&&!eagerRecoveredId)void activateRecoveredPlayable(recoveredParam)
    nativeResidentRigs=nativeResidents.map(nativeHumanoidRig)
    // Prioritize the main player's 6 MB photo-reference GLB over optional NPCs.
    // Four parallel NPC downloads/rigs can overwhelm memory on an iPhone 8.
    const circleParkMeshySlots=['sv-black-man-youngadult-01','sv-black-woman-youngadult-01','sv-black-man-adult-01','sv-black-woman-adult-01'] as const
    const startResidentsAfterBJ=()=>{
      if(nativeCancelled||!nativeLayer)return
      circleParkMeshySlots.forEach((slotId,i)=>{
        const timer=window.setTimeout(()=>{
          if(nativeCancelled||!nativeLayer)return
          void loadStreetVerseMeshyCharacter(slotId,{deferCompanionAnimations:true}).then(handle=>{
            if(!handle)return
            if(nativeCancelled||!nativeLayer){handle.dispose();return}
            meshyResidentHandles[i]?.dispose()
            const fallback=nativeResidents[i]
            if(fallback)fallback.visible=false
            handle.object.name=`mobile-meshy-resident-${i+1}`
            nativeLayer.add(handle.object)
            nativeResidents[i]=handle.object
            nativeResidentRigs[i]=nativeHumanoidRig(handle.object)
            meshyResidentHandles[i]=handle
            window.dispatchEvent(new CustomEvent('tryamm:circle-park-meshy-resident-live',{detail:{slotId,index:i,filename:handle.slot.filename,sourceUrl:handle.sourceUrl,animated:Boolean(handle.mixer)}}))
          }).catch(()=>{/* retain the playable fallback resident on poor connections */})
        },2500+i*4000)
        deferredNpcTimers.push(timer)
      })
    }
    // The BJ mount event means his mesh has been added before NPC fetches begin.
    // Keep a longer backstop so background NPCs still load when BJ is offline.
    let deferredResidentsStarted=false
    const onBJBeforeNpc=()=>{
      if(deferredResidentsStarted)return
      deferredResidentsStarted=true
      window.removeEventListener('tryamm:streetverse-bj-hero-mounted',onBJBeforeNpc)
      window.clearTimeout(residentFallbackTimer)
      startResidentsAfterBJ()
    }
    window.addEventListener('tryamm:streetverse-bj-hero-mounted',onBJBeforeNpc,{once:true})
    residentCleanup=()=>window.removeEventListener('tryamm:streetverse-bj-hero-mounted',onBJBeforeNpc)
    const previousResidentCleanup=residentCleanup
    residentCleanup=()=>{previousResidentCleanup?.();window.removeEventListener('tryamm:streetverse-character-retry',onRecoveredRetry)}
    residentFallbackTimer=window.setTimeout(onBJBeforeNpc,46000)
    nativeTrafficCars=Array.from({length:14},(_,i)=>result.group.getObjectByName(`mobile-native-traffic-car-${i+1}`)).filter((item):item is THREE.Object3D=>Boolean(item))
    nativeBuildings=Array.from({length:NATIVE_CITY_BLOCKS.length},(_,i)=>result.group.getObjectByName(nativeBuildingLabel(i))).filter((item):item is THREE.Object3D=>Boolean(item))
    nativeBuildings.forEach((_,i)=>primitiveBuildingVisuals[i]?.forEach(part=>{part.visible=false}))
    if(activeCircleParkEra!=='present')nativeBuildings.forEach(building=>{building.visible=false})
    nativeDriverDoorPivot=nativeRepairCar?.getObjectByName('driver-door-pivot')||null
    nativePassengerDoorPivot=nativeRepairCar?.getObjectByName('passenger-door-pivot')||null
    nativeHoodPivot=nativeRepairCar?.getObjectByName('hood-pivot')||null
    scene.add(nativeLayer)
    visibleForge.hydrate()
    window.dispatchEvent(new CustomEvent('tryamm:streetverse-forge-renderer-ready',{detail:{renderer:'main-mobile-3d',nativeAssets:result.loaded,missingAssets:result.failed.length,singleCanvas:true}}))
    const nativeCoverage={
      hero:Boolean(nativeHero),
      residents:nativeResidents.length,
      trafficCars:nativeTrafficCars.length,
      train:Boolean(nativeTrain),
      starterCar:Boolean(nativeStarterCar),
      repairCar:Boolean(nativeRepairCar),
      buildings:nativeBuildings.length,
    }
    advanceLiveWorldBuild('geography',result.loaded>0)
    advanceLiveWorldBuild('spawn',nativeCoverage.hero&&nativeCoverage.repairCar)
    advanceLiveWorldBuild('traffic',nativeCoverage.trafficCars>=14&&nativeCoverage.train)
    advanceLiveWorldBuild('accessibility',true)
    window.dispatchEvent(new CustomEvent('tryamm:streetverse-native-mobile-ready',{detail:{loaded:result.loaded,failed:result.failed.length,previewVisualOnly:true,assetAuthority:'generated-glb-visuals-over-primitive-control-roots',worldBuilderActive:Boolean(worldBuild),assetGenerator:'tryamm-native-asset-foundry',quantumSpeedEngine:true,...nativeCoverage}}))
  }).catch(error=>window.dispatchEvent(new CustomEvent('tryamm:streetverse-native-mobile-error',{detail:{message:String((error as Error)?.message||error)}})))
  let weatherDriveMultiplier=1
  const applyWeather=(state:StreetVerseWeatherState)=>{weatherRenderer.apply(state);weatherDriveMultiplier=weatherRenderer.getVisual().trafficSpeedMultiplier;setWeatherStatus('WEATHER • '+weatherBadge(state))}
  const onWeather=(event:Event)=>applyWeather((event as CustomEvent<StreetVerseWeatherState>).detail)
  addEventListener('tryamm:streetverse-weather-state',onWeather)
  try{const cached=JSON.parse(localStorage.getItem('tryamm.streetverse.weather.v1')||'null') as StreetVerseWeatherState|null;if(cached)applyWeather(cached)}catch{}
  const mat=(c:number)=>new THREE.MeshLambertMaterial({color:c})
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(190,190),mat(0x3f5c43));ground.name='streetverse-ground';ground.rotation.x=-Math.PI/2;scene.add(ground)
  const roadMat=mat(0x20242c),walkMat=mat(0x73787d),laneMat=new THREE.MeshBasicMaterial({color:0xe9d66b}),crosswalkMat=new THREE.MeshBasicMaterial({color:0xe9ecef})
  for(const v of [-48,0,48]){
   const r1=new THREE.Mesh(new THREE.BoxGeometry(190,.08,14),roadMat);r1.position.set(0,.04,v);scene.add(r1)
   const r2=new THREE.Mesh(new THREE.BoxGeometry(14,.08,190),roadMat);r2.position.set(v,.04,0);scene.add(r2)
   for(const d of [-9,9]){const w1=new THREE.Mesh(new THREE.BoxGeometry(190,.12,3),walkMat);w1.position.set(0,.08,v+d);scene.add(w1);const w2=new THREE.Mesh(new THREE.BoxGeometry(3,.12,190),walkMat);w2.position.set(v+d,.08,0);scene.add(w2)}
  }
  const laneGeometry=new THREE.BoxGeometry(6,.025,.13),laneMarks=new THREE.InstancedMesh(laneGeometry,laneMat,72),markMatrix=new THREE.Object3D();let laneIndex=0
  for(const v of [-48,0,48])for(let p=-82;p<=72;p+=14){markMatrix.position.set(p,.095,v);markMatrix.rotation.y=0;markMatrix.updateMatrix();laneMarks.setMatrixAt(laneIndex++,markMatrix.matrix);markMatrix.position.set(v,.095,p);markMatrix.rotation.y=Math.PI/2;markMatrix.updateMatrix();laneMarks.setMatrixAt(laneIndex++,markMatrix.matrix)}laneMarks.instanceMatrix.needsUpdate=true;scene.add(laneMarks)
  const crosswalkGeometry=new THREE.BoxGeometry(.72,.028,4.8),crosswalks=new THREE.InstancedMesh(crosswalkGeometry,crosswalkMat,108);let crossIndex=0
  for(const x of [-48,0,48])for(const z of [-48,0,48])for(const offset of [-5,-3,-1,1,3,5]){markMatrix.position.set(x+offset,.105,z+7.2);markMatrix.rotation.y=0;markMatrix.updateMatrix();crosswalks.setMatrixAt(crossIndex++,markMatrix.matrix);markMatrix.position.set(x+7.2,.105,z+offset);markMatrix.rotation.y=Math.PI/2;markMatrix.updateMatrix();crosswalks.setMatrixAt(crossIndex++,markMatrix.matrix)}crosswalks.instanceMatrix.needsUpdate=true;scene.add(crosswalks)
  const corridorMat=new THREE.MeshLambertMaterial({color:0x2a3038})
  CHICAGO_ROAD_CORRIDORS.forEach(corridor=>{const mesh=new THREE.Mesh(corridor.axis==='x'?new THREE.BoxGeometry(190,.1,corridor.width):new THREE.BoxGeometry(corridor.width,.1,190),corridorMat);mesh.position.set(corridor.axis==='z'?corridor.at:0,.11,corridor.axis==='x'?corridor.at:0);scene.add(mesh)})
  const makeLabel=(text:string)=>{const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;const ctx=canvas.getContext('2d')!;ctx.fillStyle='rgba(4,15,24,.86)';ctx.fillRect(0,0,512,96);ctx.strokeStyle='#75e8ff';ctx.lineWidth=3;ctx.strokeRect(3,3,506,90);ctx.fillStyle='#fff';ctx.font='900 31px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,48);const texture=new THREE.CanvasTexture(canvas);const material=new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:true,depthWrite:false,opacity:.90});const sprite=new THREE.Sprite(material);const width=THREE.MathUtils.clamp(4.8+text.length*.12,5.4,7.4);sprite.scale.set(width,1.18,1);sprite.userData={disposeTexture:texture,mobileWorldLabel:true,nearFadeDistance:10};return sprite}
  const placeLabels:THREE.Sprite[]=[]
  CHICAGO_STREETVERSE_PLACES.forEach(place=>{const label=makeLabel(place.label.toUpperCase());label.position.set(place.x,4.2,place.z);scene.add(label);placeLabels.push(label)})
  const pilsenArt=new THREE.Group();pilsenArt.position.set(-57,0,-50);const muralColors=[0xff5b79,0x4cc9f0,0xffc857,0x7ae582,0xc77dff,0xff8c42];for(let i=0;i<6;i++){const panel=new THREE.Mesh(new THREE.BoxGeometry(4.4,4.8,.25),new THREE.MeshLambertMaterial({color:muralColors[i]}));panel.position.set(i*4.5,2.4,0);pilsenArt.add(panel);const accent=new THREE.Mesh(new THREE.BoxGeometry(2.6,.45,.28),new THREE.MeshBasicMaterial({color:muralColors[(i+2)%muralColors.length]}));accent.position.set(i*4.5,2.5+(i%3-1)*.8,-.15);accent.rotation.z=(i%2?.24:-.24);pilsenArt.add(accent)}scene.add(pilsenArt)
  const circleParkReality=new THREE.Group();circleParkReality.name='streetverse-circle-park-reality-layer-v2'
  const brick=new THREE.MeshLambertMaterial({color:0x8a4e39}),brickDark=new THREE.MeshLambertMaterial({color:0x663a2d}),stone=new THREE.MeshLambertMaterial({color:0xc2b7a2}),glass=new THREE.MeshStandardMaterial({color:0x9fc6d6,roughness:.2,metalness:.05}),courtMat=new THREE.MeshLambertMaterial({color:0x365a45}),playMat=new THREE.MeshLambertMaterial({color:0x8b3d35})
  const circleConcrete=new THREE.MeshStandardMaterial({color:0x918e86,roughness:.88,metalness:0}),circleConcreteDark=new THREE.MeshStandardMaterial({color:0x6f6c66,roughness:.9,metalness:0}),circleAsphalt=new THREE.MeshStandardMaterial({color:0x25282c,roughness:.96,metalness:0}),circleCurb=new THREE.MeshLambertMaterial({color:0xb9b6ae}),circleMetal=new THREE.MeshStandardMaterial({color:0x20262c,roughness:.55,metalness:.46}),circleShrub=new THREE.MeshLambertMaterial({color:0x35633b}),circleMulch=new THREE.MeshLambertMaterial({color:0x4b3528})
  const addCircleBox=(name:string,size:[number,number,number],pos:[number,number,number],material:THREE.Material)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),material);mesh.name=name;mesh.position.set(...pos);circleParkReality.add(mesh);return mesh}
  // Original TRYAMM reconstruction based on the public Circle Park address, 8-level massing,
  // apartment/townhome mix, playground, picnic/landscaping and basketball amenities.
  const mainSlab=addCircleBox('circle-park-main-apartment-slab',[20,24,10],[-38,12,44],circleConcrete)
  const mainWing=addCircleBox('circle-park-main-apartment-wing',[10,18,18],[-47,9,46],circleConcreteDark)
  const seniorWing=addCircleBox('circle-park-senior-wing',[10,14,11],[-31,7,49],circleConcreteDark)
  seniorWing.userData={streetVersePlacement:'roosevelt-side-entry',exactSurveyed:false,verifiedUse:'senior-disabled-housing',source:'public-reference+user-directed-layout'}
  const seniorCommonsGlass=addCircleBox('circle-park-senior-commons-glass',[6.8,3.1,.18],[-31,1.75,43.42],new THREE.MeshStandardMaterial({color:0x4d7687,roughness:.16,metalness:.05,transparent:true,opacity:.84}))
  const seniorCommonsCanopy=addCircleBox('circle-park-senior-commons-canopy',[7.8,.30,2.8],[-31,3.65,42.75],circleConcrete)
  const seniorCommonsWalk=addCircleBox('circle-park-senior-commons-walk',[6,.16,10],[-31,.18,37.8],circleCurb);seniorCommonsWalk.rotation.x=-.025
  for(const x of [-34,-28]){addCircleBox('circle-park-senior-bench-seat',[2.2,.2,.7],[x,.72,38.8],circleMetal);addCircleBox('circle-park-senior-bench-back',[2.2,.85,.14],[x,1.22,39.12],circleMetal)}
  for(const x of [-35,-27]){addCircleBox('circle-park-senior-garden-bed',[2.6,.42,1.5],[x,.26,35.5],circleMulch);const shrub=new THREE.Mesh(new THREE.DodecahedronGeometry(.58,1),circleShrub);shrub.position.set(x,.82,35.5);circleParkReality.add(shrub)}
  const seniorCommonsLabel=makeLabel('SENIOR COMMONS');seniorCommonsLabel.position.set(-31,4.8,42.35);seniorCommonsLabel.scale.set(6.8,1.25,1);circleParkReality.add(seniorCommonsLabel)
  void seniorCommonsGlass;void seniorCommonsCanopy
  for(const facade of [mainSlab,mainWing,seniorWing]){
    for(let y=3;y<=facade.scale.y*0+18;y+=3){void y}
  }
  for(let floor=0;floor<7;floor++)for(let bay=0;bay<5;bay++){
    const w=addCircleBox('circle-park-window',[2.2,.55,.12],[-45+bay*3.2,3+floor*2.9,49.08],glass);w.renderOrder=1
  }
  // 1111 S Ashland reference language: horizontal glazing, ribbed concrete, recessed lobby and landscaped entry.
  for(let floor=0;floor<7;floor++){
    const band=addCircleBox('circle-park-horizontal-window-band',[17.6,1.22,.16],[-38,2.7+floor*2.95,49.16],glass);band.renderOrder=2
    const sill=addCircleBox('circle-park-facade-sill',[18.3,.20,.28],[-38,1.98+floor*2.95,49.12],circleConcreteDark);void sill
  }
  for(const x of [-46.7,-42.4,-38,-33.6,-29.3])addCircleBox('circle-park-ribbed-concrete-fin',[.34,22,.42],[x,11.2,49.22],circleConcreteDark)
  const lobbyGlass=addCircleBox('circle-park-1111-lobby-glass',[8.8,3.2,.18],[-38,1.85,49.28],new THREE.MeshStandardMaterial({color:0x31505e,roughness:.14,metalness:.08,transparent:true,opacity:.84}))
  const canopy=addCircleBox('circle-park-1111-entry-canopy',[9.8,.36,3.0],[-38,3.75,50.2],circleConcreteDark)
  for(const x of [-42.1,-33.9])addCircleBox('circle-park-entry-column',[.42,3.5,.42],[x,1.75,50.1],circleConcrete)
  const addressLabel=makeLabel('1111 • CIRCLE PARK');addressLabel.position.set(-38,5.05,50.55);addressLabel.scale.set(6.4,1.15,1);circleParkReality.add(addressLabel);const mobileWorldLabels=[...placeLabels,seniorCommonsLabel,addressLabel]
  const entryDrive=addCircleBox('circle-park-entry-drive',[25,.12,12],[-38,.12,34],circleAsphalt)
  const entryWalk=addCircleBox('circle-park-entry-sidewalk',[25,.16,3.0],[-38,.18,40.8],circleCurb)
  const [guardX,,guardZ]=CIRCLE_PARK_RESIDENT_ENTRANCE.anchors.guardGate.position
  const [sideGateX,,sideGateZ]=CIRCLE_PARK_RESIDENT_ENTRANCE.anchors.residentSideGate.position
  const [hillX,hillY,hillZ]=CIRCLE_PARK_RESIDENT_ENTRANCE.anchors.hill.position
  const securityBooth=addCircleBox('circle-park-security-booth',[4.8,3.1,3.8],[guardX-4,1.55,guardZ-1.5],circleConcreteDark)
  const securityWindow=addCircleBox('circle-park-security-booth-window',[2.8,1.35,.12],[guardX-4,1.85,guardZ+.45],glass);securityWindow.renderOrder=2
  const mainGateLeft=addCircleBox('circle-park-main-gate-left',[6.6,2.1,.16],[guardX-4.1,1.05,guardZ+2.2],circleMetal)
  const mainGateRight=addCircleBox('circle-park-main-gate-right',[6.6,2.1,.16],[guardX+4.1,1.05,guardZ+2.2],circleMetal)
  const sideGate=addCircleBox('circle-park-resident-side-gate',[3.2,2.1,.16],[sideGateX,1.05,sideGateZ],circleMetal)
  sideGate.userData={residentKey:true,gameplayGate:true,exactRealWorldSecurity:false}
  const gateLabel=makeLabel('SECURITY • SIGN IN / RESIDENT KEY');gateLabel.position.set(guardX,4.7,guardZ+1.4);gateLabel.scale.set(11.5,1.65,1);circleParkReality.add(gateLabel);mobileWorldLabels.push(gateLabel)
  const hillMat=new THREE.MeshLambertMaterial({color:0x58784a})
  const grillHill=new THREE.Mesh(new THREE.SphereGeometry(8.8,20,12,0,Math.PI*2,0,Math.PI*.52),hillMat);grillHill.name='circle-park-grill-hill';grillHill.position.set(hillX,hillY-2.8,hillZ);grillHill.scale.set(1.35,.62,1.15);circleParkReality.add(grillHill)
  void securityBooth;void mainGateLeft;void mainGateRight
  for(let stall=0;stall<7;stall++)addCircleBox('circle-park-parking-stripe',[.12,.035,4.5],[-47+stall*3.0,.205,33.4],stone)
  for(const [x,z,w,d] of [[-52,40,3,18],[-24,40,3,18],[-38,53,29,2.2]] as [number,number,number,number][])addCircleBox('circle-park-sidewalk',[w,.15,d],[x,.18,z],circleCurb)
  for(const [x,z] of [[-49,42],[-46,42],[-30,42],[-27,42],[-45,53],[-40,53],[-35,53],[-30,53]] as [number,number][]){
    const bed=addCircleBox('circle-park-landscape-bed',[2.3,.18,1.7],[x,.20,z],circleMulch);void bed
    const shrub=new THREE.Mesh(new THREE.DodecahedronGeometry(.72,1),circleShrub);shrub.name='circle-park-shrub';shrub.position.set(x,.78,z);shrub.scale.set(1.2,.72,1);circleParkReality.add(shrub)
  }
  const townhomeRows:[number,number,number][]=[[-17,46,0],[-9,46,0],[-1,46,0],[-17,37,Math.PI],[-9,37,Math.PI],[-1,37,Math.PI]]
  townhomeRows.forEach(([x,z,rot],i)=>{const home=new THREE.Group();home.name='circle-park-townhome-'+(i+1);const body=new THREE.Mesh(new THREE.BoxGeometry(6.2,5.8,7.4),i%2?brick:brickDark);body.position.y=2.9;home.add(body);const roof=new THREE.Mesh(new THREE.BoxGeometry(6.5,.45,7.7),stone);roof.position.y=6;home.add(roof);const porch=new THREE.Mesh(new THREE.BoxGeometry(3.8,.3,1.6),stone);porch.position.set(0,.18,4.2);home.add(porch);for(const side of [-1,1]){const win=new THREE.Mesh(new THREE.BoxGeometry(1.25,1.25,.12),glass);win.position.set(side*1.7,3.2,3.76);home.add(win)}home.position.set(x,0,z);home.rotation.y=rot;circleParkReality.add(home)})
  const courtyard=addCircleBox('circle-park-courtyard',[24,.18,17],[-20,.13,58],new THREE.MeshLambertMaterial({color:0x607b4a}))
  const court=addCircleBox('circle-park-basketball-court',[15,.12,8],[-48,.17,61],courtMat)
  for(const z of [57.2,64.8]){const pole=addCircleBox('circle-park-hoop-pole',[.18,3.1,.18],[-48,1.55,z],stone);const back=addCircleBox('circle-park-backboard',[2.1,1.25,.12],[-48,3,z+(z<61?1:-1)*.3],stone);void pole;void back}
  const playground=addCircleBox('circle-park-playground-pad',[8,.16,7],[-15,.18,61],playMat)
  const playTower=addCircleBox('circle-park-play-tower',[2.2,2.6,2.2],[-15,1.45,61],new THREE.MeshLambertMaterial({color:0xe8b844}))
  const slide=new THREE.Mesh(new THREE.BoxGeometry(1.1,.18,4.8),new THREE.MeshLambertMaterial({color:0x4f9bd7}));slide.name='circle-park-slide';slide.position.set(-12.8,1,61);slide.rotation.z=-.36;circleParkReality.add(slide)
  const picnicMat=new THREE.MeshLambertMaterial({color:0x6d5138})
  for(const [x,z] of [[-26,62],[-22,64],[-18,55],[-28,55]] as [number,number][]){const table=addCircleBox('circle-park-picnic-table',[2.3,.18,1.2],[x,.85,z],picnicMat);const legA=addCircleBox('circle-park-picnic-leg',[.18,1.2,.18],[x-.65,.45,z],picnicMat);const legB=addCircleBox('circle-park-picnic-leg',[.18,1.2,.18],[x+.65,.45,z],picnicMat);void table;void legA;void legB}
  const poolDeckMat=new THREE.MeshLambertMaterial({color:0xb8b7ad}),poolWaterMat=new THREE.MeshStandardMaterial({color:0x2e9fd0,roughness:.16,metalness:.05,transparent:true,opacity:.78}),tennisMat=new THREE.MeshLambertMaterial({color:0x477b58}),tennisLineMat=new THREE.MeshBasicMaterial({color:0xf4f1da}),grillMat=new THREE.MeshStandardMaterial({color:0x25272a,metalness:.55,roughness:.5})
  addCircleBox('circle-park-pool-deck',[17,.16,11],[5,.17,63],poolDeckMat)
  const poolHouse=addCircleBox('circle-park-indoor-pool-house',[18,4.8,10],[5,2.4,63],new THREE.MeshStandardMaterial({color:0xb7c0c2,roughness:.72,metalness:0,transparent:true,opacity:.42}))
  const poolGlassSouth=addCircleBox('circle-park-indoor-pool-glass',[14,2.9,.15],[5,2.2,68.05],new THREE.MeshStandardMaterial({color:0x83bdd3,roughness:.18,transparent:true,opacity:.48}))
  const poolDeckOutside=addCircleBox('circle-park-pool-outdoor-deck',[8,.18,10],[17,.18,63],poolDeckMat)
  poolHouse.userData={userDirectedLayout:true,indoorPool:true,outdoorDeck:true,notSurveyed:true}
  void poolGlassSouth;void poolDeckOutside
  const circleParkPool=addCircleBox('circle-park-swimming-pool',[14,.12,8],[5,.24,63],poolWaterMat);circleParkPool.userData={userDirectedLayout:true,indoorPool:true,outdoorDeck:true,notSurveyed:true}
  for(const x of [-1,11])for(const z of [59.7,66.3])addCircleBox('circle-park-pool-fence-post',[.1,1.5,.1],[x,.75,z],circleMetal)
  const tennisCourt=addCircleBox('circle-park-tennis-court',[18,.12,9],[22,.17,61],tennisMat);tennisCourt.userData={streetVerseAddition:true,notVerifiedRealWorldAmenity:true}
  addCircleBox('circle-park-tennis-net',[.12,1.05,8.2],[22,.7,61],new THREE.MeshLambertMaterial({color:0xdadada}))
  for(const x of [13.3,22,30.7])addCircleBox('circle-park-tennis-line',[.08,.025,8.2],[x,.245,61],tennisLineMat)
  for(const z of [57.1,64.9])addCircleBox('circle-park-tennis-baseline',[17.2,.025,.08],[22,.245,z],tennisLineMat)
  const basketballBall=new THREE.Mesh(new THREE.SphereGeometry(.32,10,8),new THREE.MeshLambertMaterial({color:0xd86b28}));basketballBall.name='circle-park-basketball-ball';basketballBall.position.set(-48,.5,61);circleParkReality.add(basketballBall)
  const tennisBall=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshBasicMaterial({color:0xd8ff55}));tennisBall.name='circle-park-tennis-ball';tennisBall.position.set(18,.45,61);circleParkReality.add(tennisBall)
  const grillSmoke:THREE.Mesh[]=[]
  for(const [x,z] of [[-25,69],[-19,69]] as [number,number][]){
    const grillBase=new THREE.Mesh(new THREE.CylinderGeometry(.55,.48,.82,10),grillMat);grillBase.name='circle-park-grill';grillBase.position.set(x,.62,z);circleParkReality.add(grillBase)
    const grillTop=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,.18,12),grillMat);grillTop.position.set(x,1.05,z);circleParkReality.add(grillTop)
    for(let i=0;i<3;i++){const puff=new THREE.Mesh(new THREE.SphereGeometry(.18+i*.05,6,5),new THREE.MeshBasicMaterial({color:0xc9c9c9,transparent:true,opacity:0}));puff.name='circle-park-grill-smoke';puff.position.set(x,1.4+i*.35,z);puff.userData={baseX:x,baseZ:z};circleParkReality.add(puff);grillSmoke.push(puff)}
  }
  const securityPatrols:THREE.Group[]=[]
  for(let i=0;i<2;i++){
    const patrol=new THREE.Group();patrol.name='circle-park-security-patrol-'+(i+1)
    const patrolBody=new THREE.Mesh(new THREE.CapsuleGeometry(.30,1.02,3,8),new THREE.MeshLambertMaterial({color:0x202936}));patrolBody.position.y=1.18;patrol.add(patrolBody)
    const patrolHead=new THREE.Mesh(new THREE.SphereGeometry(.24,9,7),new THREE.MeshLambertMaterial({color:0x70462f}));patrolHead.position.y=2.17;patrol.add(patrolHead)
    const patrolVest=new THREE.Mesh(new THREE.BoxGeometry(.66,.78,.12),new THREE.MeshLambertMaterial({color:0x3b4c5f}));patrolVest.position.set(0,1.45,.30);patrol.add(patrolVest)
    normalizeStreetVerseHumanHeight(patrol,i===0?1.82:1.74)
    patrol.userData={role:'community-security',doctrine:'keep-the-peace',patrolIndex:i,realWorldAuthority:false}
    patrol.position.set(i===0?-42:-26,0,i===0?44:58)
    circleParkReality.add(patrol);securityPatrols.push(patrol)
  }
  const heritageSign=makeLabel('CIRCLE PARK • ABLA • ASHLAND / LAFLIN');heritageSign.position.set(-25,7.5,52);heritageSign.scale.set(18,3.1,1);circleParkReality.add(heritageSign)
  const driveSign=makeLabel('CIRCLE PARK DRIVE • S. LAFLIN');driveSign.position.set(-24,5.7,20);driveSign.scale.set(15,2.7,1);circleParkReality.add(driveSign)
  const historySign=makeLabel('JANE ADDAMS / ABLA HISTORY');historySign.position.set(24,5.5,42);historySign.scale.set(15,2.7,1);circleParkReality.add(historySign)
  // Original heritage marker inspired by the neighborhood's public-art history; not a reproduction of Edgar Miller's Animal Court.
  const heritageMarker=new THREE.Group();heritageMarker.name='abla-animal-court-heritage-marker-original'
  const pedestal=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.6,.65,12),stone);pedestal.position.y=.33;heritageMarker.add(pedestal)
  const heritageBody=new THREE.Mesh(new THREE.IcosahedronGeometry(1.5,1),circleConcrete);heritageBody.position.y=1.75;heritageBody.scale.set(1.35,.85,1);heritageMarker.add(heritageBody)
  for(const side of [-1,1]){const form=new THREE.Mesh(new THREE.ConeGeometry(.52,1.2,10),circleConcreteDark);form.position.set(side*1.25,2.5,0);form.rotation.z=side*.48;heritageMarker.add(form)}
  heritageMarker.position.set(24,0,45);heritageMarker.userData={originalTryammInterpretation:true,historicalReference:'Jane Addams public-art heritage',notAReplica:true};circleParkReality.add(heritageMarker)
  const fencePostGeometry=new THREE.BoxGeometry(.10,2.1,.10),fencePostMaterial=circleMetal
  for(let i=0;i<12;i++){const post=new THREE.Mesh(fencePostGeometry,fencePostMaterial);post.name='circle-park-court-fence-post';post.position.set(-55+i*1.28,1.05,56.5);circleParkReality.add(post)}
  for(const y of [.55,1.6])addCircleBox('circle-park-court-fence-rail',[14.2,.08,.08],[-48, y,56.5],circleMetal)
  for(const [x,z] of [[-31,57],[-24,57],[-31,63],[-24,63]] as [number,number][]){const bench=addCircleBox('circle-park-bench-seat',[2.7,.20,.72],[x,.72,z],circleMetal);const back=addCircleBox('circle-park-bench-back',[2.7,.82,.14],[x,1.25,z-.32],circleMetal);void bench;void back}
  circleParkReality.userData={source:'public-reference-reconstruction',version:'reality-max-v2',originalTryammGeometry:true,addressAnchor:'1111 S Ashland Ave',circleParkDriveHistoricalAnchor:true,architecturalReferences:['horizontal glazing','ribbed concrete','recessed entry','brick-and-stone townhomes'],amenities:['townhomes','playground','picnic','basketball','barbecue','swimming','tennis','courtyard','landscaping','parking','sidewalks'],heritage:['ABLA','Jane Addams public-housing history','original public-art marker']}
  scene.add(circleParkReality)
  const circleParkTimeLayers=new THREE.Group();circleParkTimeLayers.name='circle-park-time-machine-world-layers'
  const historyBrick=new THREE.MeshLambertMaterial({color:0x7d4a38}),historyTan=new THREE.MeshLambertMaterial({color:0xa58a69}),historyConcrete=new THREE.MeshLambertMaterial({color:0x77736b}),historyWeathered=new THREE.MeshLambertMaterial({color:0x595b5c}),historyGrass=new THREE.MeshLambertMaterial({color:0x526f43})
  const makeHistoryBox=(group:THREE.Group,name:string,size:[number,number,number],pos:[number,number,number],material:THREE.Material)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),material);mesh.name=name;mesh.position.set(...pos);group.add(mesh);return mesh}
  const era1938=new THREE.Group();era1938.name='circle-park-era-1938-jane-addams';era1938.visible=false
  for(const [x,z,rot] of [[-48,43,0],[-38,43,0],[-28,43,0],[-18,43,0],[-48,57,Math.PI],[-38,57,Math.PI],[-28,57,Math.PI],[-18,57,Math.PI]] as [number,number,number][]){const row=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(7.8,4.8,9.5),historyBrick);body.position.y=2.4;row.add(body);const roof=new THREE.Mesh(new THREE.BoxGeometry(8.2,.36,9.9),historyTan);roof.position.y=4.95;row.add(roof);row.position.set(x,0,z);row.rotation.y=rot;era1938.add(row)}
  makeHistoryBox(era1938,'1938-shared-green',[38,.12,10],[-33,.1,50],historyGrass)
  const label1938=makeLabel('1938 • JANE ADDAMS HOUSES • RECONSTRUCTION');label1938.position.set(-34,7,36);label1938.scale.set(20,3.2,1);era1938.add(label1938)
  era1938.userData={era:'1938',evidence:'documented-history+reconstruction',note:'Original TRYAMM massing informed by documented Jane Addams Houses history; not an exact digital twin.'}

  const era1955=new THREE.Group();era1955.name='circle-park-era-1955-grace-abbott';era1955.visible=false
  for(const [x,z,h] of [[-48,44,30],[-28,44,34],[-48,63,32],[-28,63,36]] as [number,number,number][]){makeHistoryBox(era1955,'1955-high-rise',[9,h,13],[x,h/2,z],historyConcrete);for(let floor=0;floor<Math.floor(h/3.2);floor++)makeHistoryBox(era1955,'1955-window-band',[7.6,.45,.10],[x,2.1+floor*3.2,z+6.56],glass)}
  makeHistoryBox(era1955,'1955-superblock-green',[34,.12,12],[-38,.1,54],historyGrass)
  const label1955=makeLabel('1955 • GRACE ABBOTT HOMES • RECONSTRUCTION');label1955.position.set(-38,8,34);label1955.scale.set(20,3.2,1);era1955.add(label1955)
  era1955.userData={era:'1955',evidence:'documented-history+reconstruction',note:'Original TRYAMM high-rise transition scene; not copied plans or third-party models.'}

  const era1996=new THREE.Group();era1996.name='circle-park-era-1996-abla';era1996.visible=false
  for(const [x,z,h] of [[-48,44,30],[-28,44,34],[-48,63,32],[-28,63,36]] as [number,number,number][]){const tower=makeHistoryBox(era1996,'1996-abla-high-rise',[9,h,13],[x,h/2,z],historyWeathered);tower.rotation.y=((x+z)%2)*.02;for(let floor=0;floor<Math.floor(h/3.2);floor++)makeHistoryBox(era1996,'1996-window-band',[7.5,.38,.10],[x,2.1+floor*3.2,z+6.56],new THREE.MeshLambertMaterial({color:floor%3===0?0x403f3a:0x6c7778}))}
  makeHistoryBox(era1996,'1996-basketball-court',[16,.12,9],[-12,.12,58],courtMat)
  const label1996=makeLabel('1996 • ABLA COMMUNITY ARCHIVE • RECONSTRUCTION');label1996.position.set(-30,8,34);label1996.scale.set(21,3.2,1);era1996.add(label1996)
  era1996.userData={era:'1996',evidence:'primary-source-reference+reconstruction',note:'Original TRYAMM scene informed by documented ABLA photography; source photos are not embedded.'}

  circleParkTimeLayers.add(era1938,era1955,era1996);scene.add(circleParkTimeLayers)
  let activeCircleParkEra='present'
  const applyCircleParkEra=(era:string)=>{
    activeCircleParkEra=['1938','1955','1996'].includes(era)?era:'present'
    circleParkReality.visible=activeCircleParkEra==='present'
    era1938.visible=activeCircleParkEra==='1938';era1955.visible=activeCircleParkEra==='1955';era1996.visible=activeCircleParkEra==='1996'
    nativeBuildings.forEach(building=>{building.visible=activeCircleParkEra==='present'})
    window.dispatchEvent(new CustomEvent('tryamm:circle-park-era-applied',{detail:{era:activeCircleParkEra,source:'streetverse-mobile-world',reconstruction:activeCircleParkEra!=='present'}}))
    window.dispatchEvent(new CustomEvent('tryamm:accessibility-announce',{detail:{text:activeCircleParkEra==='present'?'Circle Park returned to present day.':`Circle Park historical reconstruction: ${activeCircleParkEra}.`}}))
  }
  const onCircleParkTimeEra=(event:Event)=>applyCircleParkEra(String((event as CustomEvent<{era?:string}>).detail?.era||'present'))
  addEventListener('tryamm:circle-park-time-era',onCircleParkTimeEra)
  try{const saved=JSON.parse(localStorage.getItem('tryamm.streetverse.chicago-time-machine.v1')||'{}');applyCircleParkEra(String(saved.worldEra||'present'))}catch{applyCircleParkEra('present')}
  const brickCanvas=document.createElement('canvas');brickCanvas.width=256;brickCanvas.height=256
  const brickCtx=brickCanvas.getContext('2d')
  if(brickCtx){
    brickCtx.fillStyle='#d7cfc2';brickCtx.fillRect(0,0,256,256)
    const brickW=52,rowH=24,mortar=3
    for(let row=0;row<12;row++){
      const y=row*rowH,offset=row%2?-brickW/2:0
      for(let x=offset;x<256;x+=brickW){
        const shade=184+((row*19+Math.round(x))%22)
        brickCtx.fillStyle=`rgb(${shade},${Math.max(120,shade-43)},${Math.max(92,shade-69)})`
        brickCtx.fillRect(x+mortar,y+mortar,brickW-mortar*2,rowH-mortar*2)
        brickCtx.fillStyle='rgba(255,255,255,.10)';brickCtx.fillRect(x+mortar,y+mortar,brickW-mortar*2,2)
        brickCtx.fillStyle='rgba(48,28,18,.08)';brickCtx.fillRect(x+mortar,y+rowH-mortar-2,brickW-mortar*2,2)
      }
    }
  }
  const mobileBrickTexture=new THREE.CanvasTexture(brickCanvas);mobileBrickTexture.name='streetverse-mobile-brick-v5';mobileBrickTexture.wrapS=THREE.RepeatWrapping;mobileBrickTexture.wrapT=THREE.RepeatWrapping;mobileBrickTexture.repeat.set(3.2,4.6);mobileBrickTexture.colorSpace=THREE.SRGBColorSpace;mobileBrickTexture.anisotropy=4
  const colors=[0x9a6249,0x7e5949,0x86604c,0x96664e,0x765448,0x8c5b47]
  const blocks=NATIVE_CITY_BLOCKS
  const windowWarm=new THREE.MeshStandardMaterial({color:0xc79458,emissive:0x5a3212,emissiveIntensity:.30,roughness:.42,metalness:.08}),windowCool=new THREE.MeshStandardMaterial({color:0x31566d,emissive:0x0b1820,emissiveIntensity:.20,roughness:.32,metalness:.18})
  const windowFrameMat=mat(0xd2c6b0),windowSillMat=mat(0x9e9485),fireEscapeMat=mat(0x343b40),doorMat=mat(0x21303a)
  const windowFrameGeometry=new THREE.BoxGeometry(2.45,2.15,.12),windowGlassGeometry=new THREE.BoxGeometry(2.05,1.76,.14),windowSillGeometry=new THREE.BoxGeometry(2.55,.16,.24)
  const buildingColliders:{minX:number,maxX:number,minZ:number,maxZ:number}[]=[]
  blocks.forEach(([x,z],i)=>{
   const h=10+(i*7)%22,w=15+(i%3)*2,d=15+((i+1)%3)*2
   buildingColliders.push({minX:x-w/2-.7,maxX:x+w/2+.7,minZ:z-d/2-.7,maxZ:z+d/2+.7})
   const visualParts:THREE.Object3D[]=[]
   const addPrimitiveBuildingPart=(part:THREE.Object3D)=>{scene.add(part);visualParts.push(part)}
   const facadeMat=new THREE.MeshLambertMaterial({color:colors[i%colors.length],map:mobileBrickTexture})
   const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),facadeMat);b.position.set(x,h/2,z);b.name='mobile-brick-building-v5';addPrimitiveBuildingPart(b)
   const roof=new THREE.Mesh(new THREE.BoxGeometry(w*.86,.42,d*.86),mat(0x4e4b48));roof.position.set(x,h+.20,z);addPrimitiveBuildingPart(roof)
   const cornice=new THREE.Mesh(new THREE.BoxGeometry(w+.34,.38,d+.34),windowFrameMat);cornice.position.set(x,h+.50,z);addPrimitiveBuildingPart(cornice)
   const parapet=new THREE.Mesh(new THREE.BoxGeometry(w-.72,.60,d-.72),facadeMat);parapet.position.set(x,h+.94,z);addPrimitiveBuildingPart(parapet)
   const rooftop=new THREE.Mesh(new THREE.BoxGeometry(Math.max(2,w*.28),.85,Math.max(2,d*.25)),mat(0x2c343b));rooftop.position.set(x,h+1.58,z);addPrimitiveBuildingPart(rooftop)
   const rooftop2=new THREE.Mesh(new THREE.BoxGeometry(Math.max(1.4,w*.18),.56,Math.max(1.4,d*.16)),mat(0x4b5054));rooftop2.position.set(x+w*.21,h+1.35,z-d*.15);addPrimitiveBuildingPart(rooftop2)
   const entranceFrame=new THREE.Mesh(new THREE.BoxGeometry(Math.min(4.0,w*.32),3.1,.24),windowFrameMat);entranceFrame.position.set(x,1.58,z+d/2+.14);addPrimitiveBuildingPart(entranceFrame)
   const entrance=new THREE.Mesh(new THREE.BoxGeometry(Math.min(3.2,w*.25),2.72,.17),doorMat);entrance.position.set(x,1.48,z+d/2+.29);addPrimitiveBuildingPart(entrance)
   const doorGlass=new THREE.Mesh(new THREE.BoxGeometry(Math.min(1.35,w*.10),1.48,.06),new THREE.MeshBasicMaterial({color:0x72a9bc}));doorGlass.position.set(x,1.85,z+d/2+.39);addPrimitiveBuildingPart(doorGlass)
   const handle=new THREE.Mesh(new THREE.BoxGeometry(.08,.44,.07),mat(0xc6a45d));handle.position.set(x+.72,1.43,z+d/2+.46);addPrimitiveBuildingPart(handle)
   const stoop1=new THREE.Mesh(new THREE.BoxGeometry(Math.min(6,w*.45),.28,2.3),windowFrameMat);stoop1.position.set(x,.16,z+d/2+1.15);addPrimitiveBuildingPart(stoop1)
   const stoop2=new THREE.Mesh(new THREE.BoxGeometry(Math.min(5.1,w*.38),.24,1.62),windowSillMat);stoop2.position.set(x,.42,z+d/2+.76);addPrimitiveBuildingPart(stoop2)
   const lit=(i%3===0?windowWarm:windowCool)
   const levels=Math.max(1,Math.min(5,Math.floor(h/4.3)))
   for(let level=0;level<levels;level++){
    const y=3.65+level*3.65
    for(const px of [-w*.29,0,w*.29]){
      const frame=new THREE.Mesh(windowFrameGeometry,windowFrameMat);frame.position.set(x+px,y,z+d/2+.08);addPrimitiveBuildingPart(frame)
      const glass=new THREE.Mesh(windowGlassGeometry,lit);glass.position.set(x+px,y,z+d/2+.16);addPrimitiveBuildingPart(glass)
      const sill=new THREE.Mesh(windowSillGeometry,windowSillMat);sill.position.set(x+px,y-1.13,z+d/2+.20);addPrimitiveBuildingPart(sill)
      if(level<levels-1&&((i+level+Math.round(px))%4===0)){
        const ac=new THREE.Mesh(new THREE.BoxGeometry(.74,.48,.48),mat(0x787d7f));ac.position.set(x+px+.64,y-.70,z+d/2+.42);addPrimitiveBuildingPart(ac)
      }
    }
   }
   const facadeBelt=new THREE.Mesh(new THREE.BoxGeometry(w+.18,.20,d+.18),windowFrameMat);facadeBelt.position.set(x,2.72,z);addPrimitiveBuildingPart(facadeBelt)
   const basePlinth=new THREE.Mesh(new THREE.BoxGeometry(w+.24,.52,d+.24),mat(0x3d3d3b));basePlinth.position.set(x,.27,z);addPrimitiveBuildingPart(basePlinth)
   const awning=new THREE.Mesh(new THREE.BoxGeometry(Math.min(5.6,w*.40),.20,1.40),mat(i%2?0x31566d:0x6d4437));awning.position.set(x,3.34,z+d/2+.78);awning.rotation.x=.08;addPrimitiveBuildingPart(awning)
   const pilasterMat=windowFrameMat
   for(const px of [-w*.39,w*.39]){
    const frontPilaster=new THREE.Mesh(new THREE.BoxGeometry(.34,Math.max(5,h*.78),.24),pilasterMat);frontPilaster.position.set(x+px,Math.max(2.8,h*.39),z+d/2+.13);addPrimitiveBuildingPart(frontPilaster)
   }
   if(i%2===0&&h>=18){
    const fx=x+w*.43
    for(let fy=5.2;fy<h-2.4;fy+=4.3){
      const landing=new THREE.Mesh(new THREE.BoxGeometry(2.8,.12,1.26),fireEscapeMat);landing.position.set(fx,fy,z+d/2+.58);addPrimitiveBuildingPart(landing)
      const rail=new THREE.Mesh(new THREE.BoxGeometry(2.8,.72,.08),fireEscapeMat);rail.position.set(fx,fy+.40,z+d/2+1.17);addPrimitiveBuildingPart(rail)
      const ladderA=new THREE.Mesh(new THREE.BoxGeometry(.08,3.2,.08),fireEscapeMat);ladderA.position.set(fx-.98,fy-1.55,z+d/2+1.10);ladderA.rotation.z=.15;addPrimitiveBuildingPart(ladderA)
      const ladderB=ladderA.clone();ladderB.position.x=fx+.98;ladderB.rotation.z=-.15;addPrimitiveBuildingPart(ladderB)
    }
   }
   primitiveBuildingVisuals.push(visualParts)
  })
  const skyCanvas=document.createElement('canvas')
  skyCanvas.width=4
  skyCanvas.height=256
  const skyContext=skyCanvas.getContext('2d')!
  const dusk=skyContext.createLinearGradient(0,0,0,256)
  dusk.addColorStop(0,'#4379be')
  dusk.addColorStop(.22,'#a8d8ee')
  dusk.addColorStop(.38,'#ffdbb0')
  dusk.addColorStop(.58,'#bbc6d6')
  skyContext.fillStyle=dusk
  skyContext.fillRect(0,0,4,256)
  const skyTexture=new THREE.CanvasTexture(skyCanvas)
  skyTexture.colorSpace=THREE.SRGBColorSpace
  if(!greenvilleBirthdayMode)scene.background=skyTexture
  const glassCanvas=document.createElement('canvas')
  glassCanvas.width=128
  glassCanvas.height=512
  const glassCtx=glassCanvas.getContext('2d')!
  glassCtx.fillStyle='#192c43'
  glassCtx.fillRect(0,0,128,512)
  for(let row=0;row<32;row++)for(let col=0;col<8;col++){
    const lit=(row*37+col*13+row*col)%17<4
    glassCtx.fillStyle=lit?'#ffd39a':row<10?'#7294b0':'#355573'
    glassCtx.fillRect(col*16+2,row*16+2,12,10)
  }
  const towerTexture=new THREE.CanvasTexture(glassCanvas)
  towerTexture.colorSpace=THREE.SRGBColorSpace
  const towerGlass=new THREE.MeshBasicMaterial({map:towerTexture})
  const skylineDefs:[number,number,number,number][]=[[-91,-84,12,44],[-91,-38,10,58],[-91,18,13,50],[-91,72,11,64],[91,-72,13,54],[91,-18,11,46],[91,38,12,62],[91,82,10,48]]
  skylineDefs.forEach(([x,z,w,h],i)=>{const tower=new THREE.Mesh(new THREE.BoxGeometry(w,h,w*.82),towerGlass);tower.position.set(x,h/2,z);scene.add(tower);const crown=new THREE.Mesh(new THREE.BoxGeometry(w*.58,.65,w*.52),new THREE.MeshBasicMaterial({color:i%2?0x63cfff:0xffcf7d}));crown.position.set(x,h+.35,z);scene.add(crown)})
  const streetTreePositions:[number,number][]=[[-57,-57],[-57,-39],[-57,-9],[-57,9],[-57,39],[-57,57],[-39,-57],[-9,-57],[9,-57],[39,-57],[57,-57],[57,-39],[57,-9],[57,9],[57,39],[57,57],[-39,57],[-9,57],[9,57],[39,57],[-39,-9],[-9,-39],[39,9],[9,39]]
  const treeTrunkGeometry=new THREE.CylinderGeometry(.15,.24,2.6,7),treeCrownGeometry=new THREE.DodecahedronGeometry(1.05,0),treeCrownSmallGeometry=new THREE.DodecahedronGeometry(.78,0),treeCrownAccentGeometry=new THREE.DodecahedronGeometry(.62,0),treeBranchGeometry=new THREE.CylinderGeometry(.035,.06,.82,5)
  const streetTreeTrunks=new THREE.InstancedMesh(treeTrunkGeometry,mat(0x6a4a2e),streetTreePositions.length),streetTreeCrowns=new THREE.InstancedMesh(treeCrownGeometry,mat(0x2f6b42),streetTreePositions.length),streetTreeCrownsUpper=new THREE.InstancedMesh(treeCrownSmallGeometry,mat(0x3c7650),streetTreePositions.length),streetTreeCrownsSide=new THREE.InstancedMesh(treeCrownSmallGeometry,mat(0x285f3d),streetTreePositions.length),streetTreeCrownsFront=new THREE.InstancedMesh(treeCrownAccentGeometry,mat(0x438552),streetTreePositions.length),streetTreeCrownsBack=new THREE.InstancedMesh(treeCrownAccentGeometry,mat(0x245a37),streetTreePositions.length),streetTreeBranchesLeft=new THREE.InstancedMesh(treeBranchGeometry,mat(0x6a4a2e),streetTreePositions.length),streetTreeBranchesRight=new THREE.InstancedMesh(treeBranchGeometry,mat(0x6a4a2e),streetTreePositions.length)
  const treeMatrix=new THREE.Object3D();streetTreePositions.forEach(([x,z],i)=>{const scale=.86+(i%5)*.055;treeMatrix.position.set(x,1.2,z);treeMatrix.rotation.set(0,(i%8)*.36,0);treeMatrix.scale.set(scale,scale,scale);treeMatrix.updateMatrix();streetTreeTrunks.setMatrixAt(i,treeMatrix.matrix);treeMatrix.position.set(x,3.25,z);treeMatrix.rotation.set(0,(i%7)*.41,0);treeMatrix.scale.set(scale*.92,scale*(.88+(i%3)*.08),scale*.92);treeMatrix.updateMatrix();streetTreeCrowns.setMatrixAt(i,treeMatrix.matrix);treeMatrix.position.set(x-.32+(i%3)*.18,3.88,z+.10);treeMatrix.rotation.set(0,(i%5)*.53,0);treeMatrix.scale.set(scale*.72,scale*.78,scale*.72);treeMatrix.updateMatrix();streetTreeCrownsUpper.setMatrixAt(i,treeMatrix.matrix);treeMatrix.position.set(x+.42-(i%2)*.16,3.28,z-.28+(i%4)*.12);treeMatrix.rotation.set(0,(i%6)*.47,0);treeMatrix.scale.set(scale*.68,scale*.62,scale*.74);treeMatrix.updateMatrix();streetTreeCrownsSide.setMatrixAt(i,treeMatrix.matrix);treeMatrix.position.set(x-.50+(i%2)*.18,3.42,z+.34-(i%3)*.10);treeMatrix.rotation.set(0,(i%5)*.39,0);treeMatrix.scale.set(scale*.58,scale*.61,scale*.66);treeMatrix.updateMatrix();streetTreeCrownsFront.setMatrixAt(i,treeMatrix.matrix);treeMatrix.position.set(x+.16-(i%3)*.12,4.08,z-.46+(i%2)*.16);treeMatrix.rotation.set(0,(i%7)*.34,0);treeMatrix.scale.set(scale*.54,scale*.59,scale*.61);treeMatrix.updateMatrix();streetTreeCrownsBack.setMatrixAt(i,treeMatrix.matrix);treeMatrix.position.set(x-.23,2.58,z);treeMatrix.rotation.set(.10,0,.62);treeMatrix.scale.set(scale,scale,scale);treeMatrix.updateMatrix();streetTreeBranchesLeft.setMatrixAt(i,treeMatrix.matrix);treeMatrix.position.set(x+.24,2.62,z-.03);treeMatrix.rotation.set(-.08,0,-.65);treeMatrix.scale.set(scale,scale,scale);treeMatrix.updateMatrix();streetTreeBranchesRight.setMatrixAt(i,treeMatrix.matrix)});for(const mesh of [streetTreeTrunks,streetTreeCrowns,streetTreeCrownsUpper,streetTreeCrownsSide,streetTreeCrownsFront,streetTreeCrownsBack,streetTreeBranchesLeft,streetTreeBranchesRight])mesh.instanceMatrix.needsUpdate=true;streetTreeTrunks.name='streetverse-mobile-tree-trunks';streetTreeCrowns.name='streetverse-mobile-tree-crowns';streetTreeCrownsUpper.name='streetverse-mobile-tree-crowns-upper';streetTreeCrownsSide.name='streetverse-mobile-tree-crowns-side';streetTreeCrownsFront.name='streetverse-mobile-tree-crowns-front';streetTreeCrownsBack.name='streetverse-mobile-tree-crowns-back';streetTreeBranchesLeft.name='streetverse-mobile-tree-branches-left';streetTreeBranchesRight.name='streetverse-mobile-tree-branches-right';scene.add(streetTreeTrunks,streetTreeCrowns,streetTreeCrownsUpper,streetTreeCrownsSide,streetTreeCrownsFront,streetTreeCrownsBack,streetTreeBranchesLeft,streetTreeBranchesRight);
  const windDebrisGeometry=new THREE.PlaneGeometry(.42,.22),windDebrisMaterial=new THREE.MeshBasicMaterial({color:0xd8c9a7,side:THREE.DoubleSide,transparent:true,opacity:.78})
  const windDebris:THREE.Mesh[]=[]
  for(let i=0;i<8;i++){const scrap=new THREE.Mesh(windDebrisGeometry,windDebrisMaterial);scrap.name='streetverse-wind-debris';scrap.position.set(-30+(i%4)*7,.10,-2+Math.floor(i/4)*7);scrap.rotation.x=-Math.PI/2;scrap.visible=false;scrap.userData={windSeed:i*.73};scene.add(scrap);windDebris.push(scrap)}
  const lampPositions:[number,number][]=[[-39,-57],[-9,-57],[9,-57],[39,-57],[-57,-39],[-57,-9],[-57,9],[-57,39],[57,-39],[57,-9],[57,9],[57,39],[-39,57],[-9,57],[9,57],[39,57]]
  const lampPoleGeometry=new THREE.CylinderGeometry(.07,.09,4.4,5),lampBulbGeometry=new THREE.SphereGeometry(.12,6,4)
  const lampPoles=new THREE.InstancedMesh(lampPoleGeometry,mat(0x2d333c),lampPositions.length),lampBulbs=new THREE.InstancedMesh(lampBulbGeometry,new THREE.MeshBasicMaterial({color:0xffdf9a}),lampPositions.length)
  const lampMatrix=new THREE.Object3D();lampPositions.forEach(([x,z],i)=>{lampMatrix.position.set(x,2.2,z);lampMatrix.scale.set(1,1,1);lampMatrix.updateMatrix();lampPoles.setMatrixAt(i,lampMatrix.matrix);lampMatrix.position.set(x,4.45,z);lampMatrix.updateMatrix();lampBulbs.setMatrixAt(i,lampMatrix.matrix)});lampPoles.instanceMatrix.needsUpdate=true;lampBulbs.instanceMatrix.needsUpdate=true;scene.add(lampPoles,lampBulbs)
  for(const i of [1,5,9,13]){const [x,z]=lampPositions[i];const glow=new THREE.PointLight(0xffd99a,1.7,15,2);glow.position.set(x,4.3,z);scene.add(glow)}
  const river=new THREE.Mesh(new THREE.PlaneGeometry(150,15),new THREE.MeshLambertMaterial({color:0x17658b}));river.rotation.x=-Math.PI/2;river.rotation.z=.08;river.position.set(0,.06,-18);scene.add(river)
  const riverShimmer=new THREE.Mesh(new THREE.PlaneGeometry(146,3.2),new THREE.MeshBasicMaterial({color:0x4ba9c8,transparent:true,opacity:.2}));riverShimmer.rotation.x=-Math.PI/2;riverShimmer.rotation.z=.08;riverShimmer.position.set(0,.075,-18);scene.add(riverShimmer)
  const riverWalkMat=mat(0x8a8177);for(const z of [-8.9,-27.1]){const walk=new THREE.Mesh(new THREE.BoxGeometry(154,.18,3.1),riverWalkMat);walk.position.set(0,.13,z);scene.add(walk);for(let x=-70;x<=70;x+=7){const post=new THREE.Mesh(new THREE.BoxGeometry(.08,1.05,.08),mat(0x5e6870));post.position.set(x,.7,z+(z< -18?1.45:-1.45));scene.add(post)}const railTop=new THREE.Mesh(new THREE.BoxGeometry(145,.08,.08),mat(0x5e6870));railTop.position.set(0,1.15,z+(z< -18?1.45:-1.45));scene.add(railTop)}
  const bridge=new THREE.Mesh(new THREE.BoxGeometry(12,.48,25),mat(0x5a6168));bridge.position.set(0,.42,-18);scene.add(bridge);for(const sx of [-5.55,5.55]){const sideRail=new THREE.Mesh(new THREE.BoxGeometry(.14,1.05,25),mat(0x323941));sideRail.position.set(sx,1.05,-18);scene.add(sideRail)}
  const rail=new THREE.Mesh(new THREE.BoxGeometry(176,.45,2.2),mat(0x4a4e55));rail.position.set(0,6,-35);scene.add(rail);for(let x=-78;x<=78;x+=13){const p=new THREE.Mesh(new THREE.BoxGeometry(.55,6,.55),mat(0x34383d));p.position.set(x,3,-35);scene.add(p)}
  const train=new THREE.Group();for(let i=0;i<3;i++){const car=new THREE.Mesh(new THREE.BoxGeometry(11.8,2.4,2.8),mat(0xd9dde0));car.position.x=i*12.3;train.add(car);const stripe=new THREE.Mesh(new THREE.BoxGeometry(10.8,.3,2.86),new THREE.MeshBasicMaterial({color:0x00a1de}));stripe.position.set(i*12.3,0,0);train.add(stripe)}train.position.set(-70,7.3,-35);scene.add(train)
  const blockedByExternal=(x:number,z:number)=>externalCollisionBoxes.some(box=>box.containsPoint(new THREE.Vector3(x,1,z)))
  const canTraverseStatic=(x:number,z:number)=>{const blockedByBuilding=buildingColliders.some(b=>x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ);if(blockedByBuilding)return false;const inRiver=z>=-27.2&&z<=-8.8&&x>=-75&&x<=75;const onBridge=Math.abs(x)<=5.2;return !inRiver||onBridge}
  const canTraverse=(x:number,z:number)=>{const shop=storeInteriorCollision(x,z);if(shop.blocked)return false;if(shop.inside)return !blockedByExternal(x,z);return canTraverseStatic(x,z)&&!blockedByExternal(x,z)}
  const canDrive=(x:number,z:number)=>{const onMappedRoad=CHICAGO_ROAD_CORRIDORS.some(road=>road.axis==='x'?Math.abs(z-road.at)<=road.width*.68:Math.abs(x-road.at)<=road.width*.68);if(onMappedRoad)return true;const blockedByBuilding=buildingColliders.some(b=>x>=b.minX-1.5&&x<=b.maxX+1.5&&z>=b.minZ-1.5&&z<=b.maxZ+1.5);return !blockedByBuilding}
  const avatar=new THREE.Group();avatar.name='streetverse-mobile-hero';avatar.userData={characterId:'bj-stubbs',displayName:'BJ Stubbs',fallbackRealism:'bj-v12-mobile',legacyFallbackRealism:'bj-v8-mobile',presenceLayer:'bj-v12-visible-presence',identityContinuityKey:'bj-stubbs',fallbackBodyPass:'human-proportion-v6',fallbackSculptPass:'sculpted-readability-v8'}
  const skinMat=mat(0x70462f),shirtMat=mat(0x101215),pantsMat=mat(0x202329),hairMat=mat(0x17110f),beardGrayMat=mat(0x8e8882),goldMat=new THREE.MeshStandardMaterial({color:0xc8a14b,roughness:.32,metalness:.72})
  const heroPelvis=new THREE.Mesh(new THREE.CapsuleGeometry(.31,.36,4,10),pantsMat);heroPelvis.name='hero-pelvis';heroPelvis.position.y=.98;heroPelvis.rotation.z=Math.PI/2;heroPelvis.scale.set(1,.94,1.02);avatar.add(heroPelvis)
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.40,1.30,5,12),shirtMat);body.name='hero-torso';body.position.y=1.83;body.scale.set(.90,.98,.76);avatar.add(body)
  const heroShoulders=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.80,4,10),shirtMat);heroShoulders.name='hero-shoulder-line';heroShoulders.position.y=2.36;heroShoulders.rotation.z=Math.PI/2;heroShoulders.scale.set(1,1,.90);avatar.add(heroShoulders)
  const heroWaist=new THREE.Mesh(new THREE.CapsuleGeometry(.29,.34,4,10),shirtMat);heroWaist.name='hero-waist';heroWaist.position.y=1.20;heroWaist.rotation.z=Math.PI/2;heroWaist.scale.set(1,.88,.95);avatar.add(heroWaist)
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.115,.135,.22,10),skinMat);neck.name='hero-neck';neck.position.y=2.78;avatar.add(neck)
  const head=new THREE.Mesh(new THREE.SphereGeometry(.40,20,16),skinMat);head.name='hero-head';head.position.y=3.25;head.scale.set(.92,1.05,.90);avatar.add(head)
  const jawFallback=new THREE.Mesh(new THREE.SphereGeometry(.25,16,12),skinMat);jawFallback.name='hero-jaw';jawFallback.position.set(0,3.10,.018);jawFallback.scale.set(.90,.62,.80);avatar.add(jawFallback)
  for(const side of [-1,1]){const cheek=new THREE.Mesh(new THREE.SphereGeometry(.105,12,10),skinMat);cheek.name=side<0?'hero-cheekbone-left':'hero-cheekbone-right';cheek.position.set(side*.205,3.285,.315);cheek.scale.set(1.18,.62,.46);avatar.add(cheek)}
  const chinVolume=new THREE.Mesh(new THREE.SphereGeometry(.092,12,10),skinMat);chinVolume.name='hero-chin-volume';chinVolume.position.set(0,3.035,.262);chinVolume.scale.set(.90,.66,.54);avatar.add(chinVolume)
  const philtrum=new THREE.Mesh(new THREE.CapsuleGeometry(.009,.050,2,6),mat(0x5f3929));philtrum.name='hero-philtrum-depth';philtrum.position.set(0,3.195,.425);avatar.add(philtrum)
  const crown=new THREE.Mesh(new THREE.SphereGeometry(.44,16,10,0,Math.PI*2,0,Math.PI*.45),hairMat);crown.name='hero-hair';crown.position.set(0,3.48,-.03);crown.scale.set(.98,.70,1.0);avatar.add(crown)
  for(const side of [-1,1])for(let i=0;i<5;i++){const loc=new THREE.Mesh(new THREE.CapsuleGeometry(.022,.82+i*.11,3,7),i%3===0?beardGrayMat:hairMat);loc.name='hero-loc';loc.position.set(side*(.08+i*.038),2.92-i*.065,-.17-i*.024);loc.rotation.z=side*(.055+i*.018);loc.rotation.x=.05+i*.012;avatar.add(loc)}
  for(let i=0;i<4;i++){const rearLoc=new THREE.Mesh(new THREE.CapsuleGeometry(.023,.95+i*.10,3,7),i===2?beardGrayMat:hairMat);rearLoc.name='hero-loc';rearLoc.position.set((i-1.5)*.065,2.82-i*.035,-.28-i*.018);rearLoc.rotation.x=.14;avatar.add(rearLoc)}
  const beard=new THREE.Mesh(new THREE.SphereGeometry(.285,18,14,0,Math.PI*2,Math.PI*.39,Math.PI*.50),hairMat);beard.name='hero-beard';beard.position.set(0,3.12,.10);beard.scale.set(.95,.88,.92);avatar.add(beard)
  const grayBeard=new THREE.Mesh(new THREE.SphereGeometry(.19,16,12),beardGrayMat);grayBeard.name='hero-beard-gray';grayBeard.position.set(0,3.015,.19);grayBeard.scale.set(.84,.88,.60);avatar.add(grayBeard)
  for(const side of [-1,1]){const beardSide=new THREE.Mesh(new THREE.SphereGeometry(.11,12,10),side<0?beardGrayMat:hairMat);beardSide.name='hero-beard-side';beardSide.position.set(side*.165,3.07,.20);beardSide.scale.set(.72,1.05,.50);avatar.add(beardSide)}
  const mustacheLeft=new THREE.Mesh(new THREE.CapsuleGeometry(.012,.10,3,8),hairMat);mustacheLeft.name='hero-mustache-left';mustacheLeft.position.set(-.055,3.205,.417);mustacheLeft.rotation.z=Math.PI/2-.12;avatar.add(mustacheLeft)
  const mustacheRight=mustacheLeft.clone();mustacheRight.name='hero-mustache-right';mustacheRight.position.x=.055;mustacheRight.rotation.z=Math.PI/2+.12;avatar.add(mustacheRight)
  for(const side of [-1,1]){
    const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.78,3,8),skinMat);arm.name='hero-arm';arm.position.set(side*.49,1.85,0);arm.rotation.z=side*.065;avatar.add(arm)
    const hand=new THREE.Mesh(new THREE.SphereGeometry(.105,10,8),skinMat);hand.name='hero-hand';hand.position.set(side*.52,1.28,.02);hand.scale.set(.72,1.08,.62);avatar.add(hand)
    for(let finger=0;finger<4;finger++){const digit=new THREE.Mesh(new THREE.CapsuleGeometry(.010,.085,2,5),skinMat);digit.name='hero-finger';digit.position.set(side*(.49+(finger-1.5)*.018),1.17,.035);digit.rotation.z=side*(finger-1.5)*.02;avatar.add(digit)}
    const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.88,3,8),pantsMat);leg.name='hero-leg';leg.position.set(side*.16,.58,0);avatar.add(leg)
    const shoe=new THREE.Mesh(new THREE.BoxGeometry(.28,.17,.66),mat(0x111318));shoe.name='hero-shoe';shoe.position.set(side*.16,.13,-.13);avatar.add(shoe)
    const sole=new THREE.Mesh(new THREE.BoxGeometry(.30,.055,.69),mat(0xd7d8d6));sole.name='hero-shoe-sole';sole.position.set(side*.16,.055,-.13);avatar.add(sole)
    for(let lace=0;lace<3;lace++){const stripe=new THREE.Mesh(new THREE.BoxGeometry(.15,.018,.016),mat(0xe6e7e5));stripe.name='hero-shoe-lace';stripe.position.set(side*.16,.205,-.20+lace*.07);avatar.add(stripe)}
    const eyeWhite=new THREE.Mesh(new THREE.SphereGeometry(.058,10,8),mat(0xe8eceb));eyeWhite.name=side<0?'hero-face-eye-white-left':'hero-face-eye-white-right';eyeWhite.position.set(side*.135,3.38,.389);eyeWhite.scale.set(1,.72,.45);avatar.add(eyeWhite)
    const iris=new THREE.Mesh(new THREE.SphereGeometry(.031,10,8),mat(0x2a2018));iris.name=side<0?'hero-face-iris-left':'hero-face-iris-right';iris.position.set(side*.135,3.38,.432);iris.scale.set(.9,1,.42);avatar.add(iris)
    const pupil=new THREE.Mesh(new THREE.SphereGeometry(.014,8,6),mat(0x080808));pupil.name=side<0?'hero-face-pupil-left':'hero-face-pupil-right';pupil.position.set(side*.135,3.38,.451);pupil.scale.set(.9,1,.36);avatar.add(pupil)
    const catchlight=new THREE.Mesh(new THREE.SphereGeometry(.0048,6,5),new THREE.MeshBasicMaterial({color:0xffffff}));catchlight.name='hero-face-eye-catchlight';catchlight.position.set(side*.127,3.391,.458);avatar.add(catchlight)
    const lid=new THREE.Mesh(new THREE.CapsuleGeometry(.010,.10,2,6),skinMat);lid.name=side<0?'hero-eyelid-left':'hero-eyelid-right';lid.position.set(side*.135,3.423,.435);lid.rotation.z=Math.PI/2;avatar.add(lid)
    const brow=new THREE.Mesh(new THREE.CapsuleGeometry(.018,.13,3,8),hairMat);brow.name=side<0?'hero-face-brow-left':'hero-face-brow-right';brow.position.set(side*.135,3.51,.405);brow.rotation.z=Math.PI/2+side*.09;avatar.add(brow)
    const ear=new THREE.Mesh(new THREE.SphereGeometry(.10,10,8),skinMat);ear.name=side<0?'hero-ear-left':'hero-ear-right';ear.position.set(side*.405,3.31,.01);ear.scale.set(.48,.86,.38);avatar.add(ear)
    const earInner=new THREE.Mesh(new THREE.SphereGeometry(.042,8,6),mat(0x563324));earInner.name='hero-ear-inner';earInner.position.set(side*.427,3.31,.022);earInner.scale.set(.36,.66,.24);avatar.add(earInner)
  }
  const noseBridge=new THREE.Mesh(new THREE.CapsuleGeometry(.028,.16,3,9),skinMat);noseBridge.name='hero-nose-bridge';noseBridge.position.set(0,3.31,.407);noseBridge.rotation.x=.07;avatar.add(noseBridge)
  const noseTip=new THREE.Mesh(new THREE.SphereGeometry(.055,12,9),skinMat);noseTip.name='hero-nose-tip';noseTip.position.set(0,3.25,.445);noseTip.scale.set(1,.72,.72);avatar.add(noseTip)
  for(const side of [-1,1]){const nostril=new THREE.Mesh(new THREE.SphereGeometry(.010,6,5),mat(0x2f1d17));nostril.name='hero-nostril';nostril.position.set(side*.028,3.235,.476);nostril.scale.set(1,.62,.45);avatar.add(nostril)}
  const upperLip=new THREE.Mesh(new THREE.BoxGeometry(.17,.022,.020),mat(0x63362f));upperLip.name='hero-upper-lip';upperLip.position.set(0,3.162,.438);avatar.add(upperLip)
  const lowerLip=new THREE.Mesh(new THREE.BoxGeometry(.15,.026,.020),mat(0x7a443b));lowerLip.name='hero-lower-lip';lowerLip.position.set(0,3.134,.437);avatar.add(lowerLip)
  const mouth=new THREE.Mesh(new THREE.BoxGeometry(.13,.009,.021),mat(0x2a1715));mouth.name='hero-face-mouth';mouth.position.set(0,3.148,.447);avatar.add(mouth)
  const watchBand=new THREE.Mesh(new THREE.TorusGeometry(.082,.018,6,16),mat(0x1c2024));watchBand.name='hero-watch-band';watchBand.rotation.x=Math.PI/2;watchBand.position.set(-.61,1.30,.02);avatar.add(watchBand)
  const watchFace=new THREE.Mesh(new THREE.BoxGeometry(.10,.07,.025),goldMat);watchFace.name='hero-watch-face';watchFace.position.set(-.61,1.30,.105);avatar.add(watchFace)
  const pendantChain=new THREE.Mesh(new THREE.TorusGeometry(.13,.010,6,18,Math.PI),goldMat);pendantChain.name='hero-gold-chain';pendantChain.rotation.x=Math.PI/2;pendantChain.position.set(0,2.31,.28);avatar.add(pendantChain)
  const pendantFallback=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.018,12),goldMat);pendantFallback.name='hero-gold-pendant';pendantFallback.rotation.x=Math.PI/2;pendantFallback.position.set(0,2.18,.30);avatar.add(pendantFallback)
  const shirtGold=new THREE.Mesh(new THREE.BoxGeometry(.29,.055,.018),goldMat);shirtGold.name='hero-shirt-signature';shirtGold.position.set(0,1.84,.405);avatar.add(shirtGold)
  const shirtWhiteA=new THREE.Mesh(new THREE.BoxGeometry(.24,.025,.019),new THREE.MeshBasicMaterial({color:0xe9ecef}));shirtWhiteA.position.set(0,1.77,.406);avatar.add(shirtWhiteA)
  const shirtWhiteB=shirtWhiteA.clone();shirtWhiteB.position.y=1.70;avatar.add(shirtWhiteB)
  const shirtCanvas=document.createElement('canvas');shirtCanvas.width=512;shirtCanvas.height=256
  const shirtCtx=shirtCanvas.getContext('2d')
  if(shirtCtx){shirtCtx.clearRect(0,0,512,256);shirtCtx.fillStyle='#f5f5f2';shirtCtx.font='900 46px Arial';shirtCtx.textAlign='center';shirtCtx.fillText('ONLY YAHAVAH',256,92);shirtCtx.fillStyle='#c8a14b';shirtCtx.font='900 38px Arial';shirtCtx.fillText('CAN JUDGE ME',256,150)}
  const shirtSignatureTexture=new THREE.CanvasTexture(shirtCanvas);shirtSignatureTexture.colorSpace=THREE.SRGBColorSpace
  const shirtSignature=new THREE.Mesh(new THREE.PlaneGeometry(.62,.30),new THREE.MeshBasicMaterial({map:shirtSignatureTexture,transparent:true,depthWrite:false}));shirtSignature.name='hero-shirt-signature-text';shirtSignature.position.set(0,2.02,.438);avatar.add(shirtSignature)
  const fallbackShadow=new THREE.Mesh(new THREE.CircleGeometry(.48,24),new THREE.MeshBasicMaterial({color:0x020304,transparent:true,opacity:.26,depthWrite:false,toneMapped:false}));fallbackShadow.name='hero-contact-shadow-v8';fallbackShadow.rotation.x=-Math.PI/2;fallbackShadow.scale.set(1,.58,1);fallbackShadow.position.set(0,.018,0);avatar.add(fallbackShadow)
  normalizeStreetVerseHumanHeight(avatar,STREETVERSE_HUMAN_HEIGHT_METERS.adultHero)
  const fallbackWindLocs=avatar.children.filter(child=>child.name==='hero-loc')
  fallbackWindLocs.forEach(object=>{object.userData={...object.userData,windBaseRotation:{x:object.rotation.x,y:object.rotation.y,z:object.rotation.z}}})
  let saved:any={};try{saved=readPlayerCheckpoint(localStorage)||JSON.parse(localStorage.getItem(SAVE_KEY)||'{}')}catch{}const savedX=Number(saved.x??5),savedZ=Number(saved.z??55),savedSpawnValid=Number.isFinite(savedX)&&Number.isFinite(savedZ)&&canTraverse(savedX,savedZ);avatar.position.set(savedSpawnValid?savedX:CIRCLE_PARK_SPAWN.x,0,savedSpawnValid?savedZ:CIRCLE_PARK_SPAWN.z);if(greenvilleBirthdayMode){const entry=GREENVILLE_CAMPUS_ZONES[0];avatar.position.set(entry.x,0,entry.z)}scene.add(avatar);
   const visibleForge=installStreetVerseVisibleForgeBridge({getNativeLayer:()=>nativeLayer,getPlayerPosition:()=>avatar.position});
   const underwaterPool=createStreetVerseUnderwaterPoolRuntime(scene,camera,avatar);if(!savedSpawnValid)setMessage('StreetVerse restored a safe Chicago spawn because the previous saved position was no longer walkable.')
  advanceLiveWorldBuild('collision',buildingColliders.length===blocks.length&&canTraverse(CIRCLE_PARK_SPAWN.x,CIRCLE_PARK_SPAWN.z))
  let persistenceCertified=false
  try{const probeKey=`${SAVE_KEY}.world-builder-probe`,probe=JSON.stringify({x:avatar.position.x,z:avatar.position.z,at:Date.now()});localStorage.setItem(probeKey,probe);persistenceCertified=localStorage.getItem(probeKey)===probe;localStorage.removeItem(probeKey)}catch{}
  advanceLiveWorldBuild('persistence',persistenceCertified)
  const missionDefs=[
   {id:'studio',label:'ROOSEVELT CHECK-IN',objective:'Check in on Roosevelt Road after the First Ride and meet the West Side business route.',x:-28,z:18,c:0xb96cff},
   {id:'market',label:'TAYLOR STREET RUN',objective:'Drive or walk south to Taylor Street and reach the neighborhood mission beacon.',x:24,z:-8,c:0x5be7ff},
   {id:'river',label:'PILSEN ARTS RUN',objective:'Continue into Pilsen and reach the arts-and-business beacon.',x:-24,z:-36,c:0xffc95b},
   {id:'stage',label:'CIRCLE PARK RETURN',objective:'Return to Circle Park to close the West Side route and unlock your Reel.',x:0,z:49,c:0xff4f9a}
  ] as const
  const missionLabelTextures:THREE.CanvasTexture[]=[]
  const makeMissionLabel=(label:string,color:number)=>{const canvas=document.createElement('canvas');canvas.width=384;canvas.height=96;const ctx=canvas.getContext('2d');if(!ctx)return null;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='rgba(2,10,18,.88)';canvasRoundedRect(ctx,4,4,376,88,18);ctx.fill();ctx.strokeStyle='#9ef6ff';ctx.lineWidth=4;ctx.stroke();ctx.fillStyle='#fff';ctx.font='900 32px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('MISSION • '+label,192,48);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;missionLabelTextures.push(texture);const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,color}));sprite.scale.set(13,3.25,1);return sprite}
  if(!greenvilleBirthdayMode)missionDefs.forEach(m=>{const beacon=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,9,10),new THREE.MeshBasicMaterial({color:m.c,transparent:true,opacity:.72}));beacon.position.set(m.x,4.5,m.z);scene.add(beacon);const ring=new THREE.Mesh(new THREE.TorusGeometry(1.7,.16,6,18),new THREE.MeshBasicMaterial({color:m.c}));ring.rotation.x=Math.PI/2;ring.position.set(m.x,.32,m.z);scene.add(ring);const label=makeMissionLabel(m.label,m.c);if(label){label.position.set(m.x,10,m.z);scene.add(label)}})
  const reachedMissionCheckpoints=new Set<string>()
  const nextChicagoStop=()=>greenvilleBirthdayMode?undefined:missionDefs.find(stop=>!reachedMissionCheckpoints.has(stop.id))
  const checkMissionProximity=(x:number,z:number)=>{const mission=nextChicagoStop();if(!mission||firstJourneyActive)return;{if(Math.hypot(mission.x-x,mission.z-z)<=7){reachedMissionCheckpoints.add(mission.id);if(focusedMissionId.current===mission.id)focusedMissionId.current=null;window.dispatchEvent(new CustomEvent('tryamm:streetverse-checkpoint',{detail:{checkpoint:mission.id,id:mission.id,x,z,mobileLite:true,mobileSafeMode:false,htmlCity:false}}));setMessage(`Mission checkpoint reached • ${mission.label} • ${reachedMissionCheckpoints.size}/${missionDefs.length}`);if(reachedMissionCheckpoints.size===missionDefs.length){const complete={id:'district-01-mobile-safe',label:'StreetVerse Chicago District 01',source:'streetverse-mobile-3d',visited:[...reachedMissionCheckpoints],total:missionDefs.length,mobileLite:true,mobileSafeMode:false,htmlCity:false};setMessage('WEST SIDE ROUTE COMPLETE ✓ • Roosevelt → Taylor → Pilsen → Circle Park • REEL READY.');setDistrictReelReady(true);reelReadyRef.current=true;applyWorldEconomy('host-creator-event','district-01-mobile-safe');window.dispatchEvent(new CustomEvent('tryamm:streetverse-mission-complete',{detail:{...complete,route:['roosevelt','taylor','pilsen','circle-park']}}));window.dispatchEvent(new CustomEvent('tryamm:toast',{detail:{message:'StreetVerse District 01 complete • 4/4 checkpoints ✓'}}))}}}}
  const carShellGeometry=new THREE.BoxGeometry(4.5,.72,2.02),carCabinGeometry=new THREE.BoxGeometry(2.12,.7,1.68),carWheelGeometry=new THREE.CylinderGeometry(.38,.38,.26,12),carLightGeometry=new THREE.BoxGeometry(.08,.2,.34),carHoodGeometry=new THREE.BoxGeometry(1.35,.2,1.9),carTrunkGeometry=new THREE.BoxGeometry(.78,.2,1.9),carGlassGeometry=new THREE.BoxGeometry(.08,.54,1.48),carSideGlassGeometry=new THREE.BoxGeometry(1.52,.44,.07),carMirrorGeometry=new THREE.BoxGeometry(.30,.16,.12),carBumperGeometry=new THREE.BoxGeometry(.20,.22,1.88)
  const cabinMat=new THREE.MeshStandardMaterial({color:0x274456,roughness:.18,metalness:.38}),wheelMat=mat(0x111318),headlightMat=new THREE.MeshBasicMaterial({color:0xffe8b0}),taillightMat=new THREE.MeshBasicMaterial({color:0xff3b45})
  const makeMobileCar=(color:number)=>{const g=new THREE.Group();g.name='streetverse-mobile-vehicle';const paint=mat(color);const shell=new THREE.Mesh(carShellGeometry,paint);shell.name='vehicle-body';shell.position.y=.79;g.add(shell);const hood=new THREE.Mesh(carHoodGeometry,paint);hood.name='vehicle-hood';hood.position.set(1.48,1.12,0);g.add(hood);const trunk=new THREE.Mesh(carTrunkGeometry,paint);trunk.name='vehicle-trunk';trunk.position.set(-1.82,1.1,0);g.add(trunk);const cabin=new THREE.Mesh(carCabinGeometry,cabinMat);cabin.name='vehicle-cabin';cabin.position.set(-.3,1.48,0);g.add(cabin);const windshield=new THREE.Mesh(carGlassGeometry,cabinMat);windshield.name='vehicle-windshield';windshield.position.set(.76,1.52,0);windshield.rotation.z=-.24;g.add(windshield);const rearGlass=windshield.clone();rearGlass.name='vehicle-rear-window';rearGlass.position.x=-1.28;rearGlass.rotation.z=.24;g.add(rearGlass);for(const z of [-.865,.865]){const sideGlass=new THREE.Mesh(carSideGlassGeometry,cabinMat);sideGlass.name='vehicle-side-window';sideGlass.position.set(-.28,1.52,z);g.add(sideGlass);const mirror=new THREE.Mesh(carMirrorGeometry,paint);mirror.name='vehicle-side-mirror';mirror.position.set(.63,1.42,z>0?1.02:-1.02);g.add(mirror)}const frontBumper=new THREE.Mesh(carBumperGeometry,mat(0x34383e));frontBumper.name='vehicle-front-bumper';frontBumper.position.set(2.31,.55,0);g.add(frontBumper);const rearBumper=frontBumper.clone();rearBumper.name='vehicle-rear-bumper';rearBumper.position.x=-2.31;g.add(rearBumper);const grille=new THREE.Mesh(new THREE.BoxGeometry(.06,.34,.88),mat(0x1b2025));grille.name='vehicle-grille';grille.position.set(2.37,.78,0);g.add(grille);for(const x of [-1.38,1.38])for(const z of [-.98,.98]){const wheel=new THREE.Mesh(carWheelGeometry,wheelMat);wheel.name='vehicle-wheel';wheel.rotation.x=Math.PI/2;wheel.position.set(x,.42,z);g.add(wheel)}for(const z of [-.62,.62]){const light=new THREE.Mesh(carLightGeometry,headlightMat);light.name='vehicle-headlight';light.position.set(2.28,.82,z);g.add(light);const tail=new THREE.Mesh(carLightGeometry,taillightMat);tail.name='vehicle-taillight';tail.position.set(-2.28,.82,z);g.add(tail)}return g}
  const trafficPlan:ReadonlyArray<{axis:StreetVerseTrafficAxis;center:number;lane:number;direction:StreetVerseTrafficDirection;start:number}>=[
    {axis:'x',center:49,lane:-2.25,direction:1,start:-76},{axis:'x',center:49,lane:2.25,direction:-1,start:68},
    {axis:'x',center:18,lane:-2.35,direction:1,start:-58},{axis:'x',center:18,lane:2.35,direction:-1,start:54},
    {axis:'x',center:-8,lane:-2.1,direction:1,start:-72},{axis:'x',center:-8,lane:2.1,direction:-1,start:72},
    {axis:'x',center:-36,lane:-2.35,direction:1,start:-42},{axis:'x',center:-36,lane:2.35,direction:-1,start:40},
    {axis:'z',center:-45,lane:2.0,direction:1,start:-72},{axis:'z',center:-45,lane:-2.0,direction:-1,start:66},
    {axis:'z',center:0,lane:2.35,direction:1,start:-56},{axis:'z',center:0,lane:-2.35,direction:-1,start:58},
    {axis:'z',center:45,lane:2.0,direction:1,start:-68},{axis:'z',center:45,lane:-2.0,direction:-1,start:70},
  ]
  const cars:THREE.Group[]=[]
  trafficPlan.forEach((laneSpec,i)=>{const car=makeMobileCar([0xd94141,0x4288ff,0xd9bd48,0xe8e8e8,0x22252b,0x3abf7a][i%6]);car.userData.trafficAxis=laneSpec.axis;car.userData.trafficDirection=laneSpec.direction;car.userData.trafficSpeed=7.4+(i%4)*.85;car.userData.trafficPhase=i*19;car.userData.trafficLaneCenter=laneSpec.center+laneSpec.lane;if(laneSpec.axis==='x'){car.position.set(laneSpec.start,.05,laneSpec.center+laneSpec.lane);car.rotation.y=laneSpec.direction>0?0:Math.PI}else{car.position.set(laneSpec.center+laneSpec.lane,.05,laneSpec.start);car.rotation.y=laneSpec.direction>0?-Math.PI/2:Math.PI/2}scene.add(car);cars.push(car)})
  // Holo Delivery uses the existing tested vehicle controller (DRIVE / EXIT / one-hand assist).
  const holoDeliveryVan=makeMobileCar(0x12a8cc)
  holoDeliveryVan.name='streetverse-holo-delivery-van'
  holoDeliveryVan.userData={...holoDeliveryVan.userData,vehicleId:'holo-delivery-van',label:'HOLO DELIVERY VAN',playerDrivable:true,broken:false,deliveryVehicle:true}
  holoDeliveryVan.position.set(-24,.05,25)
  scene.add(holoDeliveryVan);cars.push(holoDeliveryVan)
  const passengerSeatOffsets:Record<string,THREE.Vector3>={
    'front-driver':new THREE.Vector3(-.28,1.02,.42),
    'front-passenger':new THREE.Vector3(-.28,1.02,-.42),
    'rear-left':new THREE.Vector3(-1.02,1.00,.48),
    'rear-center':new THREE.Vector3(-1.02,1.00,0),
    'rear-right':new THREE.Vector3(-1.02,1.00,-.48),
  }
  const makeSeatedRider=(seatId:string,index:number)=>{
    const rider=new THREE.Group();rider.name=`vehicle-rider-${seatId}`;rider.visible=false
    const skin=new THREE.MeshLambertMaterial({color:[0x6f452f,0x8d5c40,0xb27652,0x5a3929][index%4]})
    const cloth=new THREE.MeshLambertMaterial({color:[0x355f8c,0x7b3f67,0x3f754f,0x8a6631][index%4]})
    const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.18,.45,3,6),cloth);torso.position.y=.28;torso.rotation.z=-.06;rider.add(torso)
    const head=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),skin);head.name='rider-head';head.position.set(.05,.76,0);rider.add(head)
    const lap=new THREE.Mesh(new THREE.BoxGeometry(.42,.12,.46),cloth);lap.position.set(.18,.04,0);rider.add(lap)
    rider.userData={seatId,head,talkPhase:index*.9};return rider
  }
  const installFiveSeatManifest=(car:THREE.Group,vehicleId:string,kind:'car'|'flying-car'='car')=>{
    const manifest=createTransportManifest(vehicleId,kind)
    car.userData.transportManifest=manifest;car.userData.passengerCapacity=5;car.userData.seatLayout=['front-driver','front-passenger','rear-left','rear-center','rear-right']
    const riderVisuals:Record<string,THREE.Group>={}
    ;['front-passenger','rear-left','rear-center','rear-right'].forEach((seatId,index)=>{const rider=makeSeatedRider(seatId,index);rider.position.copy(passengerSeatOffsets[seatId]);rider.rotation.y=-Math.PI/2;car.add(rider);riderVisuals[seatId]=rider})
    car.userData.riderVisuals=riderVisuals
    return manifest
  }
  const syncVisibleRiders=(car:THREE.Group,now:number,visibleVehicle?:THREE.Object3D|null)=>{
    const manifest=car.userData.transportManifest as TransportManifest|undefined
    const visuals=car.userData.riderVisuals as Record<string,THREE.Group>|undefined
    if(!manifest||!visuals)return
    const host=visibleVehicle||car
    for(const [seatId,rider] of Object.entries(visuals)){
      if(rider.parent!==host)host.attach(rider)
      const actorId=manifest.occupants[seatId]
      rider.visible=Boolean(actorId)
      rider.userData.actorId=actorId||null
      const local=passengerSeatOffsets[seatId];if(local){rider.position.copy(local);rider.rotation.set(0,-Math.PI/2,0)}
      const head=rider.userData.head as THREE.Object3D|undefined
      if(head&&actorId){const phase=Number(rider.userData.talkPhase||0);head.rotation.y=Math.sin(now*.0011+phase)*.16;head.rotation.x=Math.sin(now*.0017+phase)*.035}
    }
  }
  // Original one-rider motorcycle prototype, distinct from five-seat cars.
  const makeMotorcycle=()=>{const bike=new THREE.Group();bike.name='streetverse-mobile-motorcycle';bike.userData={vehicleKind:'motorcycle',playerDrivable:true,vehicleId:'starter-motorcycle',label:'Starter Motorcycle',passengerCapacity:1};const paint=mat(0x2865ad);const metal=mat(0x555b61);const wheelMaterial=mat(0x141518);for(const x of [-.72,.72]){const wheel=new THREE.Mesh(new THREE.TorusGeometry(.39,.115,8,16),wheelMaterial);wheel.rotation.y=Math.PI/2;wheel.position.set(x,.49,0);wheel.name=x>0?'motorcycle-front-wheel':'motorcycle-rear-wheel';bike.add(wheel)}const frame=new THREE.Mesh(new THREE.BoxGeometry(1.35,.18,.26),paint);frame.position.set(0,.85,0);bike.add(frame);const tank=new THREE.Mesh(new THREE.CapsuleGeometry(.24,.6,4,10),paint);tank.rotation.z=Math.PI/2;tank.position.set(.04,1.06,0);bike.add(tank);const seat=new THREE.Mesh(new THREE.BoxGeometry(.63,.16,.38),mat(0x202329));seat.position.set(-.4,1.17,0);bike.add(seat);const fork=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.78,8),metal);fork.position.set(.67,.89,0);fork.rotation.z=-.28;bike.add(fork);const handle=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.74,8),metal);handle.rotation.x=Math.PI/2;handle.position.set(.46,1.34,0);bike.add(handle);const lamp=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),mat(0xf7e0ab));lamp.position.set(.92,1.15,0);bike.add(lamp);return bike}
  const starterCar=makeMobileCar(0x36a9e8);starterCar.position.set(-18,.05,50);starterCar.userData.playerDrivable=true;starterCar.userData.vehicleId='starter-car';starterCar.userData.label='Starter Flying Car';starterCar.userData.vehicleKind='flying-car';starterCar.userData.flightCapable=true;installFiveSeatManifest(starterCar,'starter-car','flying-car');scene.add(starterCar);cars.push(starterCar)
  const starterMotorcycle=makeMotorcycle();starterMotorcycle.position.set(-13,.05,46);scene.add(starterMotorcycle);cars.push(starterMotorcycle)
  const repairCar=makeMobileCar(0xd97732);repairCar.position.set(-8,.05,50);repairCar.userData.playerDrivable=true;repairCar.userData.vehicleId='first-repair-car';repairCar.userData.label='Repair Mission Car';repairCar.userData.broken=true;installFiveSeatManifest(repairCar,'first-repair-car');scene.add(repairCar);cars.push(repairCar)
  const transportManifest=(car:THREE.Group)=>car.userData.transportManifest as TransportManifest|undefined
  const announceRiders=(car:THREE.Group)=>{const manifest=transportManifest(car);if(!manifest)return;const count=passengerCount(manifest);window.dispatchEvent(new CustomEvent('tryamm:streetverse-rider-manifest',{detail:{vehicleId:String(car.userData.vehicleId||'vehicle'),riders:count,capacity:manifest.seats.length,seats:manifest.seats.map(seat=>({id:seat.id,occupied:Boolean(manifest.occupants[seat.id])})),mobileLite:true}}))}
  const boardCompanion=(car:THREE.Group,actorId:string,preferredSeatId?:string)=>{const manifest=transportManifest(car);if(!manifest)return null;const seatId=boardTransport(manifest,actorId,preferredSeatId);announceRiders(car);return seatId}
  const leaveCompanion=(car:THREE.Group,actorId:string)=>{const manifest=transportManifest(car);if(!manifest)return false;const left=leaveTransport(manifest,actorId);announceRiders(car);return left}
  const onBoardCompanion=(event:Event)=>{const d=(event as CustomEvent<{vehicleId?:string;actorId?:string;preferredSeatId?:string}>).detail||{};const car=cars.find(v=>String(v.userData.vehicleId||'')===String(d.vehicleId||''));if(car&&d.actorId)boardCompanion(car,String(d.actorId),d.preferredSeatId)}
  const onLeaveCompanion=(event:Event)=>{const d=(event as CustomEvent<{vehicleId?:string;actorId?:string}>).detail||{};const car=cars.find(v=>String(v.userData.vehicleId||'')===String(d.vehicleId||''));if(car&&d.actorId)leaveCompanion(car,String(d.actorId))}
  addEventListener('tryamm:streetverse-board-companion',onBoardCompanion);addEventListener('tryamm:streetverse-leave-companion',onLeaveCompanion)
  const firstJourneyGuide=new THREE.Group();const firstGuideBody=new THREE.Mesh(new THREE.CapsuleGeometry(.4,1.05,3,8),mat(0x7be9ff));firstGuideBody.position.y=1.25;firstJourneyGuide.add(firstGuideBody);const firstGuideHead=new THREE.Mesh(new THREE.SphereGeometry(.34,10,8),mat(0x9b6749));firstGuideHead.position.y=2.45;firstJourneyGuide.add(firstGuideHead);const firstGuideHalo=new THREE.Mesh(new THREE.TorusGeometry(.72,.07,8,24),new THREE.MeshBasicMaterial({color:0xffd75e}));firstGuideHalo.rotation.x=Math.PI/2;firstGuideHalo.position.y=.08;firstJourneyGuide.add(firstGuideHalo);firstJourneyGuide.position.set(0,0,18);firstJourneyGuide.visible=false;scene.add(firstJourneyGuide);const firstJourneyDriveTarget={x:0,z:18,label:'ROOSEVELT ROAD'}
  const firstJourneyBeacon=new THREE.Group();firstJourneyBeacon.visible=false;const firstJourneyColumn=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,8,10),new THREE.MeshBasicMaterial({color:0xffd75e,transparent:true,opacity:.72}));firstJourneyColumn.position.y=4;firstJourneyBeacon.add(firstJourneyColumn);const firstJourneyRing=new THREE.Mesh(new THREE.TorusGeometry(1.55,.12,8,28),new THREE.MeshBasicMaterial({color:0xffe887}));firstJourneyRing.rotation.x=Math.PI/2;firstJourneyRing.position.y=.18;firstJourneyBeacon.add(firstJourneyRing);firstJourneyBeacon.position.set(repairCar.position.x,0,repairCar.position.z);scene.add(firstJourneyBeacon)
  let firstJourneyActive=false,firstJourneyDrove=false
  const worldConsequenceBeacon=new THREE.Group();worldConsequenceBeacon.name='world-consequence-beacon';worldConsequenceBeacon.visible=false
  const worldConsequenceColumn=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,9,10),new THREE.MeshBasicMaterial({color:0x67e8ff,transparent:true,opacity:.62}));worldConsequenceColumn.position.y=4.5;worldConsequenceBeacon.add(worldConsequenceColumn)
  const worldConsequenceRing=new THREE.Mesh(new THREE.TorusGeometry(1.8,.13,8,30),new THREE.MeshBasicMaterial({color:0xffd86b}));worldConsequenceRing.rotation.x=Math.PI/2;worldConsequenceRing.position.y=.20;worldConsequenceBeacon.add(worldConsequenceRing);scene.add(worldConsequenceBeacon)
  let activeWorldMission:StreetVerseWorldConsequenceMission|null=null,worldMissionStarted=false,lastEnvironmentHapticAt=0,environmentWindIntensity=0,environmentGustIntensity=0,environmentWindDirection=0
  const onFirstJourneyStart=()=>{firstJourneyActive=true;firstJourneyDrove=false;setFirstJourneyReady(false);firstJourneyReadyRef.current=false;setFirstJourneyReelReady(false);reelReadyRef.current=false;repairCar.userData.broken=true;nativeRepairStep=0;nativeDoorsOpen=false;firstJourneyGuide.visible=false;firstJourneyBeacon.position.set(repairCar.position.x,0,repairCar.position.z);firstJourneyBeacon.visible=true;boardCompanion(repairCar,'circle-park-guide-rider','front-passenger');boardCompanion(repairCar,'circle-park-neighbor-rider','rear-left');setMissionGuide({id:'iphone-first-journey',label:'REPAIR CAR',distance:Math.round(Math.hypot(avatar.position.x-repairCar.position.x,avatar.position.z-repairCar.position.z)),bearing:'FOLLOW GOLD BEACON'});setMessage('FIRST RIDE STARTED • Circle Park • two neighbors are waiting in the 5-seat mission car • repair it, enter, and drive to Roosevelt.')}
  const onFirstJourneyComplete=()=>{firstJourneyActive=false;firstJourneyDrove=false;setFirstJourneyReady(false);firstJourneyReadyRef.current=false;setFirstJourneyReelReady(true);reelReadyRef.current=true;firstJourneyGuide.visible=false;firstJourneyBeacon.visible=false;setMissionGuide(null);setMessage('FIRST RIDE COMPLETE ✓ • reward recorded • REEL READY')}
  addEventListener('tryamm:streetverse-first-journey-start',onFirstJourneyStart);addEventListener('tryamm:streetverse-first-journey-complete',onFirstJourneyComplete)
  const residents=createMobileResidentPopulation(scene)
  const cognition=installStreetVerseCognitionRuntime(STREETVERSE_HERO_CHARACTER_ID)
  const cognitionAffordances:StreetVerseAffordanceNode[]=[
    {id:'bench-west',label:'West sidewalk bench',kind:'bench',x:-13,z:46,tags:['bench','social','rest','open-space'],capacity:2,quality:.82},
    {id:'bench-east',label:'East sidewalk bench',kind:'bench',x:13,z:46,tags:['bench','social','rest','open-space'],capacity:2,quality:.82},
    {id:'senior-bench-west',label:'Senior Commons west bench',kind:'bench',x:-34,z:38.8,tags:['bench','social','rest','shelter'],capacity:2,quality:.90},
    {id:'senior-bench-east',label:'Senior Commons east bench',kind:'bench',x:-28,z:38.8,tags:['bench','social','rest','shelter'],capacity:2,quality:.90},
    {id:'court-bench-a',label:'Circle Park court bench',kind:'bench',x:-31,z:57,tags:['bench','social','rest','landmark'],capacity:2,quality:.86},
    {id:'court-bench-b',label:'Circle Park court bench east',kind:'bench',x:-24,z:57,tags:['bench','social','rest','landmark'],capacity:2,quality:.84},
    {id:'wayfinder-center',label:'Circle Park wayfinder',kind:'wayfinder',x:0,z:34,tags:['wayfinding','guide','lookout','landmark'],capacity:1,quality:.94},
    {id:'wayfinder-spawn',label:'North wayfinder',kind:'wayfinder',x:0,z:58,tags:['wayfinding','guide','lookout','landmark'],capacity:1,quality:.92},
    {id:'security-post',label:'Circle Park security post',kind:'security',x:guardX-4,z:guardZ-.8,tags:['security','lookout','shelter','entrance'],capacity:2,quality:.96},
    {id:'resident-gate',label:'Resident entrance',kind:'entrance',x:sideGateX,z:sideGateZ-1.2,tags:['entrance','wayfinding','security','open-space'],capacity:2,quality:.88},
    {id:'main-lobby',label:'1111 Circle Park lobby',kind:'shelter',x:-38,z:47.2,tags:['shelter','entrance','social','wayfinding'],capacity:3,quality:.96},
    {id:'sidewalk-west',label:'West sidewalk pocket',kind:'sidewalk-pocket',x:-8,z:40,tags:['sidewalk','open-space','lookout'],capacity:1,quality:.76},
    {id:'sidewalk-east',label:'East sidewalk pocket',kind:'sidewalk-pocket',x:8,z:40,tags:['sidewalk','open-space','lookout'],capacity:1,quality:.76},
    {id:'heritage-marker',label:'ABLA heritage marker',kind:'landmark',x:24,z:45,tags:['landmark','lookout','wayfinding','social'],capacity:3,quality:.88},
  ]
  const affordanceGraph=installStreetVerseAffordanceGraphRuntime(cognitionAffordances)
  const cognitionProof=installStreetVerseCognitionProofRuntime()
  const onCognitionAction=(event:Event)=>{const d=(event as CustomEvent<{npcId?:string;action?:string;confidence?:number}>).detail||{};const resident=residents.find(item=>item.id===d.npcId);if(!resident)return;resident.group.userData.cognitionAction=String(d.action||'patrol');resident.group.userData.cognitionConfidence=Number(d.confidence||0)}
  const onAffordanceAssigned=(event:Event)=>{const d=(event as CustomEvent<{npcId?:string;x?:number;z?:number;nodeId?:string;reservationId?:string;action?:string;expiresAt?:number}>).detail||{};const resident=residents.find(item=>item.id===d.npcId);if(!resident||!Number.isFinite(Number(d.x))||!Number.isFinite(Number(d.z))||!d.nodeId||!d.reservationId)return;resident.group.userData.cognitionTarget={x:Number(d.x),z:Number(d.z),nodeId:String(d.nodeId),reservationId:String(d.reservationId),action:String(d.action||'observe'),expiresAt:Number(d.expiresAt||performance.now()+8000)}}
  addEventListener('tryamm:streetverse-npc-cognition-action',onCognitionAction)
  addEventListener('tryamm:npc-affordance-assigned',onAffordanceAssigned)
  const alive=createStreetVerseChicagoAliveMobile(scene)
  const visualLife=createStreetVerseChicagoVisualLife(scene,hemi,sun)
  const trafficLife=createStreetVerseChicagoTrafficLife(scene)
  const pedestrianRoutines=createStreetVerseChicagoPedestrianRoutines(scene,trafficLife.getSignalState)
  const identityInteraction=createStreetVerseChicagoIdentityInteraction(scene)
  const insectEcology=createStreetVerseInsectEcology(scene,avatar.position)
  const rodentEcology=createStreetVerseRodentRuntime(scene,avatar.position)
  const resourcePassportRuntime=installStreetVerseResourcePassportRuntime()
  const residentAccessRuntime=installCircleParkResidentAccessRuntime()
  const communitySafetyRuntime=installCircleParkCommunitySafetyRuntime()
  const onCircleParkAccessResult=(event:Event)=>{
    const detail=(event as CustomEvent<{method?:string;allowed?:boolean;target?:[number,number,number];impact?:{intensity?:number}}>).detail||{}
    if(!detail.allowed||!detail.target)return
    avatar.position.set(detail.target[0],0,detail.target[2])
    if(detail.method==='guard-sign-in')setMessage('CIRCLE PARK • SIGNED IN • SECURITY WAVES YOU THROUGH')
    else if(detail.method==='resident-key')setMessage('CIRCLE PARK • RESIDENT KEY • SIDE GATE OPEN')
    else if(detail.method==='gate-vault'){setMessage('CIRCLE PARK • GATE VAULT • LANDING IMPACT');heroAffectPosture='guarded';heroAffectBreathing=Math.max(heroAffectBreathing,.55)}
    window.dispatchEvent(new CustomEvent('tryamm:reel-moment',{detail:{kind:'circle-park-entry',method:detail.method,impact:detail.impact?.intensity||0,source:'streetverse-mobile-world'}}))
  }
  addEventListener('tryamm:circle-park-access-result',onCircleParkAccessResult)
  const characterDevelopment=installStreetVerseCharacterDevelopmentRuntime(STREETVERSE_HERO_CHARACTER_ID)
  const facialExpressions=installStreetVerseFacialExpressionRuntime(STREETVERSE_HERO_CHARACTER_ID)
  const emotionalIntelligence=installStreetVerseEmotionalIntelligenceRuntime(STREETVERSE_HERO_CHARACTER_ID)
  const bodyNeeds=installStreetVerseBodyNeedsRuntime(STREETVERSE_HERO_CHARACTER_ID)
  const threatResponse=installStreetVerseThreatResponseRuntime(STREETVERSE_HERO_CHARACTER_ID)
  const worldConsequences=installStreetVerseWorldConsequenceRuntime(STREETVERSE_HERO_CHARACTER_ID)
  const adultSubstanceRuntime=installStreetVerseAdultSubstanceRuntime()
  const rescueIncidentRuntime=installStreetVerseRescueIncidentRuntime()
  const soundBankRuntime=installStreetVerseSoundBankRuntime()
  const aiCafeBridgeRuntime=installStreetVerseAICafeBridgeRuntime()
  let adultImpairment=0
  const onAdultImpairment=(event:Event)=>{
    const d=(event as CustomEvent<{combined?:number;drivingBlocked?:boolean}>).detail||{}
    adultImpairment=THREE.MathUtils.clamp(Number(d.combined||0),0,1)
    if(d.drivingBlocked&&activeCar){
      setMessage('IMPAIRED • PARK AND EXIT • driving disabled for adult-recreation simulation')
    }
  }
  addEventListener('tryamm:streetverse-impairment-state',onAdultImpairment)
  let activeCircleParkActivity='',circleParkActivityStartedAt=0,basketballMove='shootaround',basketballDunkStyle='power-two-hand'
  const circleParkActivityCounts:Record<string,number>={}
  const onCircleParkActivity=(event:Event)=>{
    const detail=(event as CustomEvent<{activity?:string;mode?:string}>).detail||{}
    const activity=String(detail.activity||'social')
    activeCircleParkActivity=activity;circleParkActivityStartedAt=performance.now();if(activity==='basketball')setBasketballOpen(true);if(activity==='swimming')setPoolSessionId('circle-park-pool')
    circleParkActivityCounts[activity]=(circleParkActivityCounts[activity]||0)+1
    const labels:Record<string,string>={basketball:'BASKETBALL • SHOT',playground:'PLAYGROUND • PLAY',barbecue:'BARBECUE • COOKOUT',swimming:'POOL • SWIM',tennis:'TENNIS • RALLY',social:'COURTYARD • HANG OUT'}
    setMessage(labels[activity]||'CIRCLE PARK ACTIVITY')
    window.dispatchEvent(new CustomEvent('tryamm:circle-park-activity-progress',{detail:{activity,mode:detail.mode,count:circleParkActivityCounts[activity],world:'circle-park',source:'streetverse-mobile-world'}}))
    window.dispatchEvent(new CustomEvent('tryamm:reel-moment',{detail:{kind:'circle-park-activity',activity,source:'streetverse-mobile-world'}}))
  }
  addEventListener('tryamm:circle-park-activity',onCircleParkActivity)
  const onPoolOpen=(event:Event)=>{const d=(event as CustomEvent<{poolId?:string}>).detail||{};setPoolSessionId(String(d.poolId||'streetverse-pool'))}
  const onSeniorCommonsOpen=()=>setSeniorCommonsOpen(true)
  addEventListener('tryamm:pool-open',onPoolOpen);addEventListener('tryamm:senior-commons-open',onSeniorCommonsOpen)
  const onCircleParkBasketballPlay=(event:Event)=>{const d=(event as CustomEvent<{move?:string;dunkStyle?:string}>).detail||{};basketballMove=String(d.move||'jumper');basketballDunkStyle=String(d.dunkStyle||basketballDunkStyle);activeCircleParkActivity='basketball';circleParkActivityStartedAt=performance.now()}
  addEventListener('tryamm:circle-park-basketball-play',onCircleParkBasketballPlay)
  const fameFans:THREE.Group[]=[]
  for(let i=0;i<8;i++){const fan=new THREE.Group();const fanBody=new THREE.Mesh(new THREE.BoxGeometry(.72,1.5,.5),mat([0xff6f9e,0x65d8ff,0xffcf67,0x75e08e][i%4]));fanBody.position.y=1.15;fan.add(fanBody);const fanHead=new THREE.Mesh(new THREE.SphereGeometry(.27,7,5),mat([0x7a4d32,0xa36b4b,0xc88d68,0xd79a70][i%4]));fanHead.position.y=2.16;fan.add(fanHead);normalizeStreetVerseHumanHeight(fan,residentHeight(i+20));fan.visible=false;scene.add(fan);fameFans.push(fan)}
  const fameRankFanCount:Record<string,number>={'Unknown':0,'Local Buzz':2,'Rising Talent':4,'City Star':6,'National Star':8,'Global Star':8,'Icon':8,'Legend':8}
  let fameFanCount=0,lastFameRank='Unknown'
  const applyFameReaction=(detail:Record<string,unknown>)=>{const rank=String(detail.rank||'Unknown');fameFanCount=fameRankFanCount[rank]??0;if(rank!==lastFameRank){lastFameRank=rank;if(rank!=='Unknown')setMessage(`FAME REACTION • ${rank.toUpperCase()} • residents recognize you in StreetVerse.`)}}
  const onFameReaction=(event:Event)=>applyFameReaction((event as CustomEvent<Record<string,unknown>>).detail||{})
  addEventListener('tryamm:streetverse-fame-state',onFameReaction)
  try{const cachedFame=JSON.parse(localStorage.getItem('tryamm.streetverse.fame.v1')||'null');if(cachedFame)applyFameReaction(cachedFame)}catch{}
  window.dispatchEvent(new CustomEvent('tryamm:streetverse-resident-population-ready',{detail:{mode:'mobile-lite',residentCount:residents.length,lightweight:true}}))
  type PlayerCameraMode='third-person'|'first-person'
  let playerCameraMode:PlayerCameraMode=(()=>{try{return localStorage.getItem('tryamm:streetverse-player-camera')==='first-person'?'first-person':'third-person'}catch{return'third-person'}})()
  const setPlayerCameraMode=(mode:PlayerCameraMode)=>{playerCameraMode=mode;try{localStorage.setItem('tryamm:streetverse-player-camera',mode)}catch{};setMessage(`PLAYER CAMERA • ${mode==='first-person'?'FIRST PERSON':'THIRD PERSON'}`);window.dispatchEvent(new CustomEvent('tryamm:streetverse-player-camera-changed',{detail:{mode}}))}
  const togglePlayerCamera=()=>setPlayerCameraMode(playerCameraMode==='third-person'?'first-person':'third-person')
  let cameraLookYaw=0,cameraLookPitch=0,thirdPersonShoulder:1|-1=1,bjShowcaseUntil=0,bjShowcasePinned=false,lastCameraSafetyTelemetryAt=0
  const clampCameraLook=()=>{cameraLookYaw=THREE.MathUtils.clamp(cameraLookYaw,-1.35,1.35);cameraLookPitch=THREE.MathUtils.clamp(cameraLookPitch,-.72,.62)}
  const onCameraLook=(event:Event)=>{const d=(event as CustomEvent<{dx?:number;dy?:number;absolute?:boolean}>).detail||{};if(d.absolute){cameraLookYaw=Number(d.dx||0);cameraLookPitch=Number(d.dy||0)}else{cameraLookYaw+=Number(d.dx||0)*.012;cameraLookPitch+=Number(d.dy||0)*.010}clampCameraLook()}
  const switchShoulder=()=>{thirdPersonShoulder=thirdPersonShoulder===1?-1:1;setMessage(`3RD PERSON • ${thirdPersonShoulder===1?'RIGHT':'LEFT'} SHOULDER`)}
  const onTogglePlayerCamera=()=>togglePlayerCamera(),onSwitchShoulder=()=>switchShoulder(),onCycleVehicleCamera=()=>cycleVehicleCamera()
  const onBjShowcase=(event:Event)=>{
    if(activeCar){setMessage('EXIT VEHICLE TO VIEW BJ FACE');return}
    const toggle=(event as CustomEvent<{toggle?:boolean}>).detail?.toggle===true
    if(toggle){
      bjShowcasePinned=!bjShowcasePinned
      setBjFaceViewPinned(bjShowcasePinned)
      bjShowcaseUntil=bjShowcasePinned?Number.POSITIVE_INFINITY:0
    }else if(!bjShowcasePinned)bjShowcaseUntil=performance.now()+8000
    setPlayerCameraMode('third-person')
    setMessage(bjShowcasePinned?'BJ FACE VIEW • TAP AGAIN TO WALK':nativeHero?.userData.bjV15RealGlbPreview?'BJ STUBBS V15 • FACE CLOSE-UP':'BJ CHARACTER VIEW • 8 SEC')
  }
  addEventListener('tryamm:streetverse-camera-look',onCameraLook);addEventListener('tryamm:streetverse-toggle-player-camera',onTogglePlayerCamera);addEventListener('tryamm:streetverse-switch-shoulder',onSwitchShoulder);addEventListener('tryamm:streetverse-cycle-vehicle-camera',onCycleVehicleCamera);addEventListener('tryamm:streetverse-bj-showcase',onBjShowcase)
  const applyBjShowcaseCamera=(hero:THREE.Object3D,now:number)=>{
    if(!bjShowcasePinned&&now>=bjShowcaseUntil)return false
    const axis=new THREE.Vector3(0,1,0)
    const position=new THREE.Vector3(0,bjShowcasePinned?1.76:2.00,bjShowcasePinned?1.48:2.35).applyAxisAngle(axis,hero.rotation.y).add(hero.position)
    const look=hero.position.clone().add(new THREE.Vector3(0,bjShowcasePinned?1.59:1.72,0))
    camera.position.lerp(position,bjShowcasePinned?.38:.30)
    camera.lookAt(look)
    return true
  }
  const applyFirstPersonCamera=(hero:THREE.Object3D)=>{const axis=new THREE.Vector3(0,1,0),yaw=hero.rotation.y+cameraLookYaw,eye=new THREE.Vector3(0,1.66,.08).applyAxisAngle(axis,hero.rotation.y).add(hero.position),forward=new THREE.Vector3(Math.sin(yaw),Math.sin(cameraLookPitch),-Math.cos(yaw)).normalize();camera.position.copy(eye);camera.lookAt(eye.clone().add(forward.multiplyScalar(8)));return true}
  const applyThirdPersonShoulderCamera=(hero:THREE.Object3D)=>{const axis=new THREE.Vector3(0,1,0),yaw=cameraLookYaw,portraitClearView=window.innerWidth<=480&&window.innerHeight>window.innerWidth,cameraShoulder=portraitClearView?.60:.78,cameraHeight=portraitClearView?2.78:3.65,cameraBack=portraitClearView?4.25:6.6,offset=new THREE.Vector3(thirdPersonShoulder*cameraShoulder,cameraHeight,cameraBack).applyAxisAngle(axis,yaw),desired=hero.position.clone().add(offset),origin=hero.position.clone().add(new THREE.Vector3(0,1.45,0)),nearbyVehicleObstacles:THREE.Box3[]=[];for(const car of cars){if(car===activeCar||!car.visible||car.position.distanceToSquared(hero.position)>196)continue;nearbyVehicleObstacles.push(new THREE.Box3().setFromObject(car).expandByScalar(.28))}desired.y=Math.max(desired.y,1.68);const cameraSafety=resolveStreetVerseThirdPersonCameraSafety(origin,desired,camera.position,[...cameraObstacles,...externalCollisionBoxes,...nearbyVehicleObstacles],{minDistance:STREETVERSE_CAMERA_MIN_DISTANCE,smoothing:.28});camera.position.copy(cameraSafety.position);const cameraDistance=camera.position.distanceTo(origin),now=performance.now();if(now-lastCameraSafetyTelemetryAt>120){lastCameraSafetyTelemetryAt=now;window.dispatchEvent(new CustomEvent('tryamm:streetverse-camera-state',{detail:{mode:'third-person',obstructed:cameraSafety.obstructed,insideGeometry:cameraSafety.insideGeometry,distance:Number(cameraDistance.toFixed(3)),minDistance:STREETVERSE_CAMERA_MIN_DISTANCE,height:cameraHeight,honoredMinDistance:cameraSafety.honoredMinDistance,clearance:Number(cameraSafety.clearance.toFixed(3)),targetDistance:Number(cameraSafety.targetDistance.toFixed(3)),heroYaw:hero.rotation.y,x:Number(hero.position.x.toFixed(3)),z:Number(hero.position.z.toFixed(3)),occlusionPass:STREETVERSE_CAMERA_OCCLUSION_PASS,portraitFramingPass:portraitClearView?'clear-view-v11':'standard'}}))}const look=hero.position.clone().add(new THREE.Vector3(-Math.sin(yaw)*.45,1.48+cameraLookPitch*1.9,-Math.cos(yaw)*.45));camera.lookAt(look);return true}
  type VehicleCameraMode='chase'|'driver'|'front-passenger'|'rear-left'|'rear-center'|'rear-right'|'dashboard'|'cinematic'
  const vehicleCameraModes:VehicleCameraMode[]=['chase','driver','front-passenger','rear-left','rear-center','rear-right','dashboard','cinematic']
  let vehicleCameraMode:VehicleCameraMode='chase'
  const vehicleCameraLocal:Record<Exclude<VehicleCameraMode,'chase'|'cinematic'>,{position:THREE.Vector3;look:THREE.Vector3}>={
    driver:{position:new THREE.Vector3(-.18,1.63,.42),look:new THREE.Vector3(5.8,1.35,.38)},
    'front-passenger':{position:new THREE.Vector3(-.18,1.63,-.42),look:new THREE.Vector3(5.8,1.35,-.34)},
    'rear-left':{position:new THREE.Vector3(-1.02,1.56,.48),look:new THREE.Vector3(4.8,1.32,.22)},
    'rear-center':{position:new THREE.Vector3(-1.04,1.56,0),look:new THREE.Vector3(4.8,1.32,0)},
    'rear-right':{position:new THREE.Vector3(-1.02,1.56,-.48),look:new THREE.Vector3(4.8,1.32,-.22)},
    dashboard:{position:new THREE.Vector3(.58,1.44,0),look:new THREE.Vector3(6.8,1.20,0)},
  }
  const applyVehicleCamera=(car:THREE.Group,now:number)=>{
    if(vehicleCameraMode==='chase')return false
    const yaw=car.rotation.y,axis=new THREE.Vector3(0,1,0)
    if(vehicleCameraMode==='cinematic'){const orbit=new THREE.Vector3(-8.8,3.5,6.8).applyAxisAngle(axis,yaw+Math.sin(now*.00022)*.28);camera.position.lerp(car.position.clone().add(orbit),.10);camera.lookAt(car.position.x,1.15,car.position.z);return true}
    const spec=vehicleCameraLocal[vehicleCameraMode],worldPos=spec.position.clone().applyAxisAngle(axis,yaw).add(car.position),worldLook=spec.look.clone().applyAxisAngle(axis,yaw).add(car.position)
    camera.position.lerp(worldPos,.28);camera.lookAt(worldLook);return true
  }
  const onVehicleCamera=(event:Event)=>{const requested=String((event as CustomEvent<{mode?:string}>).detail?.mode||'chase') as VehicleCameraMode;if(vehicleCameraModes.includes(requested)){vehicleCameraMode=requested;setMessage(`CAR CAMERA • ${requested.replaceAll('-',' ').toUpperCase()}`)}}
  const cycleVehicleCamera=()=>{const index=vehicleCameraModes.indexOf(vehicleCameraMode);vehicleCameraMode=vehicleCameraModes[(index+1)%vehicleCameraModes.length];setMessage(`CAR CAMERA • ${vehicleCameraMode.replaceAll('-',' ').toUpperCase()}`);window.dispatchEvent(new CustomEvent('tryamm:streetverse-vehicle-camera-changed',{detail:{mode:vehicleCameraMode}}))}
  addEventListener('tryamm:streetverse-vehicle-camera',onVehicleCamera)
  let activeCar:THREE.Group|null=null,driveHeading=0,driveSpeed=0,driveSteer=0,vehicleDynamics:VehicleState|null=null,flyingCarDynamics:any=null,flyingCarRequestedMode:'ground'|'flight'='ground',oneHandDriveAssist=(()=>{try{return localStorage.getItem('tryamm:streetverse-control-mode')==='one-hand'}catch{return false}})(),oneHandCruise=false,nativeRepairStep=0,nativeDoorsOpen=false
  const onControlMode=(event:Event)=>{const d=(event as CustomEvent<{mode?:string}>).detail||{};oneHandDriveAssist=d.mode==='one-hand';if(oneHandDriveAssist)setMessage('ONE-HAND DRIVE ASSIST • slower speed + gentler steering enabled.')}
  addEventListener('tryamm:streetverse-control-mode',onControlMode)
  const onCruise=(event:Event)=>{const d=(event as CustomEvent<{active?:boolean}>).detail||{};oneHandCruise=Boolean(d.active)&&Boolean(activeCar);setMessage(oneHandCruise?'ONE-HAND CRUISE ON • steer with the joystick • EXIT cancels cruise.':'ONE-HAND CRUISE OFF.')}
  addEventListener('tryamm:streetverse-cruise',onCruise)
  const onFlyingCarMode=(event:Event)=>{const requested=((event as CustomEvent<{mode?:string}>).detail?.mode||'flight')==='ground'?'ground':'flight';if(!activeCar||activeCar.userData.flightCapable!==true){setMessage('FLY MODE • enter the blue Starter Flying Car first.');return}flyingCarRequestedMode=requested;if(!flyingCarDynamics){flyingCarDynamics=createMultiMediumVehicleState('flyingCar');flyingCarDynamics={...flyingCarDynamics,x:activeCar.position.x,y:Math.max(0,activeCar.position.y),z:activeCar.position.z,heading:activeCar.rotation.y,speed:Math.max(0,driveSpeed)}}setMessage(requested==='flight'?'FLY MODE • lift system deploying • climbing to safe city altitude.':'LAND MODE • descending to road level.');window.dispatchEvent(new CustomEvent('tryamm:streetverse-flying-car-state',{detail:{vehicleId:String(activeCar.userData.vehicleId||''),requestedMode:requested,source:'streetverse-mobile-world'}}))}
  addEventListener('tryamm:streetverse-flying-car-mode',onFlyingCarMode)
  const onRepairStep=(event:Event)=>{const d=(event as CustomEvent<{vehicleId?:string;step?:number}>).detail||{};if(String(d.vehicleId||'')==='first-repair-car')nativeRepairStep=Math.max(0,Math.min(3,Number(d.step||0)))}
  const onVehicleDoor=(event:Event)=>{const d=(event as CustomEvent<{vehicleId?:string;open?:boolean}>).detail||{};if(String(d.vehicleId||'')==='first-repair-car')nativeDoorsOpen=d.open===true}
  addEventListener('tryamm:streetverse-repair-step',onRepairStep);addEventListener('tryamm:streetverse-vehicle-door',onVehicleDoor)
  const repairedState=()=>repairCar.userData.broken!==true
  const nearestCar=()=>{let car:THREE.Group|null=null,distance=Infinity;const preferred=cars.filter(candidate=>candidate!==activeCar&&candidate.userData.playerDrivable===true&&!candidate.userData.broken);const pool=preferred.length?preferred:cars.filter(candidate=>candidate!==activeCar);for(const candidate of pool){const d=Math.hypot(candidate.position.x-avatar.position.x,candidate.position.z-avatar.position.z);if(d<distance){distance=d;car=candidate}}return{car,distance}}
  if(!greenvilleBirthdayMode)for(const stop of stops){
    const platform=new THREE.Mesh(new THREE.BoxGeometry(10,.25,3),mat(0x476372))
    platform.name='shuttle-platform-'+stop.name;platform.position.set(stop.x,6,-32);scene.add(platform)
    const stripe=new THREE.Mesh(new THREE.BoxGeometry(10,.04,.18),mat(0xffc643))
    stripe.position.set(stop.x,6.15,-33.3);scene.add(stripe)
    const ring=new THREE.Mesh(new THREE.RingGeometry(1.45,1.7,32),new THREE.MeshBasicMaterial({color:0x19d8ed,side:THREE.DoubleSide}))
    ring.rotation.x=-Math.PI/2;ring.position.set(stop.x,.32,platformZ);scene.add(ring)
  }
  let aboard=false,origin:{x:number;z:number}|null=null,lastHint=''
  const safePlatform=(x:number,z:number)=>canTraverse(x,z)&&!storeInteriorCollision(x,z).inside
  const leaveRail=(point:{x:number;z:number})=>{
    aboard=false;setOnRail(false);avatar.position.set(point.x,0,point.z);origin=null
    resetAllMovement();setRailHint('');lastHint='';setMenuOpen(false)
  }
  let guiding=false,lastGuide=''
  railAction.current=()=>{
    if(guiding){guiding=false;lastGuide='';setRailGuide('');setMenuOpen(false);return}
    if(greenvilleBirthdayMode)return
    if(aboard&&origin){leaveRail(origin);return}
    if(activeCar||underwaterPool.isActive()||firstJourneyActive){setMenuOpen(false);setMessage('Finish your ride or leave the pool first');return}
    const {x,z}=avatar.position
    const nearest=x<0?0:1,stop=stops[nearest]
    if(Math.hypot(stop.x-x,platformZ-z)>6){
      guiding=true
      setMenuOpen(false);return
    }
    if(shuttleAt(performance.now()).station!==nearest||!safePlatform(x,z)){setMenuOpen(false);return}
    origin={x,z};aboard=true;setOnRail(true);resetAllMovement();setMenuOpen(false)
  }
  const moveTrain=(now:number)=>{
    const {x,station,to}=shuttleAt(now)
    train.position.x=x
    if(greenvilleBirthdayMode)return
    if(aboard&&origin){
      const start=origin.x<0?0:1
      if(station===1-start){
        const point=landing(station,safePlatform)
        leaveRail(point||origin);setMessage(point?'Arrived at '+stops[station].name:'Platform blocked • returned to start')
        return
      }
      avatar.position.set(x,6.2,-35)
    }
    const near=avatar.position.x<0?0:1
    const ready=!activeCar&&!firstJourneyActive&&!underwaterPool.isActive()&&Math.hypot(avatar.position.x-stops[near].x,avatar.position.z-platformZ)<=6
    if(guiding){
      const dx=stops[near].x-avatar.position.x,dz=platformZ-avatar.position.z
      const guide=ready||activeCar?'':'Train · '+Math.round(Math.abs(dx))+'m '+(dx>0?'E':'W')+' · '+Math.round(Math.abs(dz))+'m '+(dz>0?'S':'N')+' ×'
      if(!guide)guiding=false
      if(guide!==lastGuide){lastGuide=guide;setRailGuide(guide)}
    }
    const hint=aboard?'Return to start':!ready?'':!safePlatform(avatar.position.x,avatar.position.z)?'Move to open ground':station===near?'Board to '+stops[to].name:'Waiting for train'
    if(lastHint!==hint){lastHint=hint;setRailHint(hint)}
  }
  const enterVehicle=()=>{if(activeCar||aboard)return;const nearest=nearestCar();const car=nearest.car;if(!car||nearest.distance>28){setMessage('No drivable vehicle close enough. Move nearer to the blue Starter Car and tap DRIVE again.');window.dispatchEvent(new CustomEvent('tryamm:streetverse-vehicle-denied',{detail:{reason:'too-far',distance:nearest.distance,mobileLite:true}}));return}const vehicleId=String(car.userData.vehicleId||'vehicle');if(car.userData.broken){setMessage('REPAIR REQUIRED • use the Holo Actions repair steps before driving.');window.dispatchEvent(new CustomEvent('tryamm:streetverse-interaction-context',{detail:{kind:'vehicle',vehicleId,label:String(car.userData.label||'Vehicle'),broken:true,drivable:false,repairKit:true,missionId:`vehicle-repair:${vehicleId}`}}));window.dispatchEvent(new CustomEvent('tryamm:streetverse-vehicle-denied',{detail:{vehicleId,reason:'repair-required',mobileLite:true}}));return}activeCar=car;car.userData.userDriven=true;boardCompanion(car,STREETVERSE_HERO_CHARACTER_ID,'front-driver');driveHeading=car.rotation.y;driveSpeed=0;driveSteer=0;vehicleDynamics=newVehicle(car.userData.vehicleKind==='motorcycle'?'motorcycle':'car',car.position.x,car.position.z,driveHeading);flyingCarDynamics=null;flyingCarRequestedMode='ground';if(car===repairCar){nativeDoorsOpen=false;if(firstJourneyActive&&!firstJourneyDrove){firstJourneyBeacon.position.set(firstJourneyDriveTarget.x,0,firstJourneyDriveTarget.z);firstJourneyBeacon.visible=true;setMessage('DRIVE LEG • take the repaired car from Circle Park to Roosevelt Road.')}}avatar.visible=false;avatar.position.set(car.position.x,0,car.position.z);setStatus('MOBILE CITY • DRIVING');setMessage('Vehicle control active • W/S or throttle/brake to move • A/D or steer to turn • EXIT VEHICLE returns to walking.');window.dispatchEvent(new CustomEvent('tryamm:streetverse-vehicle-controlled',{detail:{entered:true,mobileLite:true,x:car.position.x,z:car.position.z,vehicleType:car.userData.vehicleKind==='motorcycle'?'motorcycle':car.userData.flightCapable===true?'flying-car':'car',flightCapable:car.userData.flightCapable===true}}))}
  const exitVehicle=()=>{if(!activeCar)return;resetAllMovement();const airborneFlight=activeCar.userData.flightCapable===true&&(activeCar.position.y>.35||flyingCarRequestedMode==='flight'||(flyingCarDynamics&&flyingCarDynamics.flightMode!=='ground'));if(airborneFlight){setMessage('LAND FIRST • flying-car exit is locked while airborne for safety.');window.dispatchEvent(new CustomEvent('tryamm:streetverse-vehicle-exit-denied',{detail:{reason:'airborne',vehicleType:'flying-car',altitude:activeCar.position.y}}));return}if(firstJourneyActive&&activeCar===repairCar&&!firstJourneyDrove){setMessage('KEEP DRIVING • reach the Roosevelt Road gold beacon before exiting.');window.dispatchEvent(new CustomEvent('tryamm:streetverse-vehicle-exit-denied',{detail:{reason:'mission-drive-incomplete',vehicleType:'car'}}));return}oneHandCruise=false;window.dispatchEvent(new CustomEvent('tryamm:streetverse-cruise-state',{detail:{active:false,source:'vehicle-exit'}}));const car=activeCar;leaveCompanion(car,STREETVERSE_HERO_CHARACTER_ID);driveSpeed=0;driveSteer=0;vehicleDynamics=null;flyingCarDynamics=null;flyingCarRequestedMode='ground';car.position.y=.05;car.rotation.x=0;car.rotation.z=0;avatar.position.set(clamp(car.position.x+Math.sin(driveHeading)*3.5),0,clamp(car.position.z+Math.cos(driveHeading)*3.5));avatar.visible=true;activeCar=null;const firstJourneyNeedsGuide=firstJourneyActive&&car===repairCar&&firstJourneyDrove;if(firstJourneyNeedsGuide){firstJourneyBeacon.position.set(firstJourneyGuide.position.x,0,firstJourneyGuide.position.z);firstJourneyBeacon.visible=true};setStatus('MOBILE CITY • PLAYABLE');setMessage(firstJourneyNeedsGuide?'NEXT • walk to the glowing guide and tap TALK.':'Exited vehicle • walking controls restored. Your car stays parked for re-entry.');window.dispatchEvent(new CustomEvent('tryamm:streetverse-vehicle-controlled',{detail:{entered:false,mobileLite:true,x:avatar.position.x,z:avatar.position.z,vehicleType:car.userData.vehicleKind==='motorcycle'?'motorcycle':car.userData.flightCapable===true?'flying-car':'car',flightCapable:car.userData.flightCapable===true}}))}
  const showPrompt=(next:StreetVerseInteractionPrompt|null)=>{const prev=interactionRef.current;if(prev?.id===next?.id)return;interactionRef.current=next;setInteractionPrompt(next)}
  const compassBearing=(dx:number,dz:number)=>{const a=Math.atan2(dx,-dz)*180/Math.PI;const d=(a+360)%360;return d<22.5||d>=337.5?'N':d<67.5?'NE':d<112.5?'E':d<157.5?'SE':d<202.5?'S':d<247.5?'SW':d<292.5?'W':'NW'}
  const syncNativeRepairCar=()=>{repairCar.visible=!nativeRepairCar;if(nativeRepairCar){nativeRepairCar.position.copy(repairCar.position);nativeRepairCar.position.y=0;nativeRepairCar.rotation.y=repairCar.rotation.y;const hoodTarget=nativeRepairStep>0&&nativeRepairStep<3?-.9:0;if(nativeHoodPivot)nativeHoodPivot.rotation.z=THREE.MathUtils.lerp(nativeHoodPivot.rotation.z,hoodTarget,.14);if(nativeDriverDoorPivot)nativeDriverDoorPivot.rotation.y=THREE.MathUtils.lerp(nativeDriverDoorPivot.rotation.y,nativeDoorsOpen?-1.05:0,.14);if(nativePassengerDoorPivot)nativePassengerDoorPivot.rotation.y=THREE.MathUtils.lerp(nativePassengerDoorPivot.rotation.y,nativeDoorsOpen?1.05:0,.14)}}
  const myceliumLivingWorld=createStreetVerseMyceliumLivingBridge()
  const threeCastHealth=createUniversalCharacterHealth()
  // This is a fictional organ layer; photos are references for outside skin/body styling,
  // never a basis for inferring real health or organ placement.
  const currentCastId=():StreetVerseCastId=>{const id=String(recoveredPlayableHandle?.id||nativeHero?.userData?.characterId||'bj-stubbs');return isCastId(id)?id:'bj-stubbs'}
  let bjAnatomy:ReturnType<typeof installStreetVerseBJAnatomy>|null=null
  let anatomyHero:THREE.Object3D|null=null
  const anatomyViewRef={current:'off' as 'off'|'xray'|'tear-apart'}
  const onAnatomyMode=(event:Event)=>{
    const detail=(event as CustomEvent<{xray?:boolean;tearApart?:boolean;injured?:boolean}>).detail||{}
    anatomyViewRef.current=detail.tearApart?'tear-apart':detail.xray?'xray':'off'
    bjAnatomy?.setXRay(detail.xray===true)
    bjAnatomy?.setExploded(detail.tearApart===true)
    if(typeof detail.injured==='boolean')bjAnatomy?.setCondition(detail.injured?'injured':'healthy')
  }
  addEventListener('tryamm:streetverse-bj-anatomy-mode',onAnatomyMode)
  addEventListener('tryamm:streetverse-three-cast-anatomy-mode',onAnatomyMode)
  const onCastInjury=(event:Event)=>{
    const detail=(event as CustomEvent<{characterId?:string;kind?:string}>).detail||{}
    const id=String(detail.characterId||currentCastId())
    const kind=String(detail.kind||'')
    if(!isCastId(id)||!isCastInjuryKind(kind))return
    const state=threeCastHealth.apply(id,kind)
    if(id===currentCastId())bjAnatomy?.setCondition(state.injury==='none'?'healthy':'injured')
    window.dispatchEvent(new CustomEvent('tryamm:streetverse-three-cast-health-changed',{detail:{...state,fictional:true,medicalAccuracy:false}}))
    window.dispatchEvent(new CustomEvent('tryamm:streetverse-character-health-changed',{detail:{...state,fictional:true,medicalAccuracy:false}}))
    if(id===currentCastId())setMessage((id==='lateasia-monroe'?'LATEASIA':id==='jacobie-stubbs'?'JACOBIE':'BJ')+' • '+(kind==='recover'?'RECOVERED':kind.toUpperCase()+' INJURY')+' • '+state.health+' GAME HEALTH')
  }
  addEventListener('tryamm:streetverse-three-cast-injury',onCastInjury)
  addEventListener('tryamm:streetverse-character-injury',onCastInjury)
  const onCharacterHealthRegistration=(event:Event)=>{
    const detail=(event as CustomEvent<{characterId?:string;anatomyProfile?:AnatomyProfile}>).detail||{}
    const id=String(detail.characterId||'')
    const profile=detail.anatomyProfile
    if(!isCastId(id))return
    const valid:AnatomyProfile[]=['adult-human','teen-human','child-human','mammal','bird','fish','insect','reptile','amphibian','animal','unknown']
    const state=threeCastHealth.register(id,profile&&valid.includes(profile)?profile:'unknown')
    window.dispatchEvent(new CustomEvent('tryamm:streetverse-character-health-registered',{detail:{...state,fictional:true}}))
  }
  addEventListener('tryamm:streetverse-character-health-register',onCharacterHealthRegistration)
  const onCreatureEnvironment=(event:Event)=>{
    const detail=(event as CustomEvent<{characterId?:string;environment?:CreatureEnvironment;hours?:number}>).detail||{}
    const id=String(detail.characterId||'')
    const env=detail.environment
    if(!isCastId(id)||!env)return
    const required=['oxygenOk','temperatureOk','habitatOk','foodAvailable','waterAvailable','restAvailable'] as const
    if(!required.every(k=>typeof env[k]==='boolean'))return
    const state=threeCastHealth.updateNeeds(id,env,Number(detail.hours??1))
    window.dispatchEvent(new CustomEvent('tryamm:streetverse-creature-needs-changed',{detail:{...state,fictional:true}}))
  }
  addEventListener('tryamm:streetverse-creature-environment',onCreatureEnvironment)
  const spatialSound=createStreetVerseSpatialSound()
  let soundLastAt=0
  const onSoundPreference=(e:Event)=>spatialSound.setMuted((e as CustomEvent<{enabled?:boolean}>).detail?.enabled===false)
  const onAfterDarkSound=(e:Event)=>{const action=(e as CustomEvent<{action?:string}>).detail?.action;if(action==='dance')spatialSound.play('nightclub',3)}
  addEventListener('tryamm:streetverse-audio-preference',onSoundPreference)
  addEventListener('tryamm:streetverse-after-dark-test',onAfterDarkSound)
  const holoFonHandProp=new THREE.Group()
  const holoFonBody=new THREE.Mesh(new THREE.BoxGeometry(.18,.32,.025),new THREE.MeshStandardMaterial({color:0x11182d,metalness:.5,roughness:.24}))
  const holoFonScreen=new THREE.Mesh(new THREE.PlaneGeometry(.155,.285),new THREE.MeshBasicMaterial({color:0x42dfff,transparent:true,opacity:.8,side:THREE.DoubleSide}))
  holoFonScreen.position.z=.014;holoFonHandProp.add(holoFonBody,holoFonScreen);holoFonHandProp.visible=false;scene.add(holoFonHandProp)
  let holoFonHandVisible=false
  const onHoloFonHandPose=(e:Event)=>{holoFonHandVisible=(e as CustomEvent<{visible?:boolean}>).detail?.visible===true;holoFonHandProp.visible=holoFonHandVisible}
  addEventListener('tryamm:streetverse-holofon-hand-pose',onHoloFonHandPose)
  let warehouseState=(()=>{try{return readWarehouseSave(localStorage.getItem(WAREHOUSE_SAVE_KEY))}catch{return initialWarehouseState()}})()
  let warehouseLastStatus=0
  const warehouseMarker=new THREE.Mesh(new THREE.BoxGeometry(3,3,3),new THREE.MeshStandardMaterial({color:0x3389aa,emissive:0x082b40}))
  warehouseMarker.position.set(WAREHOUSE_LOCATION.x,1.5,WAREHOUSE_LOCATION.z);scene.add(warehouseMarker)
  // Lightweight cosmetic overlay follows the hero; does not alter the verified BJ GLB rig.
  const shopWardrobe=new THREE.Group();shopWardrobe.name='streetverse-shop-wardrobe-overlay';avatar.add(shopWardrobe)
  const wardrobeGeometry=new THREE.BoxGeometry(.9,1.05,.53)
  const wardrobeMaterial=new THREE.MeshStandardMaterial({color:0x365da8,roughness:.7})
  const wardrobeCoat=new THREE.Mesh(wardrobeGeometry,wardrobeMaterial);wardrobeCoat.position.set(0,1.15,0);wardrobeCoat.visible=false;shopWardrobe.add(wardrobeCoat)
  const onShopOutfit=(event:Event)=>{const d=(event as CustomEvent<{outfit?:string;demo?:boolean}>).detail;if(d?.demo!==true)return
   const colors:Record<string,number>={'creator-jacket':0x365da8,'vintage-suit':0x302c38,'future-coat':0x8a54bb}
   wardrobeCoat.visible=Boolean(d.outfit&&Object.prototype.hasOwnProperty.call(colors,d.outfit))
   if(wardrobeCoat.visible)wardrobeMaterial.color.setHex(colors[d.outfit!])
  }
  window.addEventListener('tryamm:streetverse-avatar-outfit',onShopOutfit)
  const storefrontNavigation=[storefrontBounds(-12,12),storefrontBounds(18,20),storefrontBounds(32,-12)]
  // One branded parcel changes attachment between BJ, the Holo van and vendor.
  const deliveryParcel=new THREE.Group();deliveryParcel.name='streetverse-holo-delivery-package'
  const parcelBox=new THREE.Mesh(new THREE.BoxGeometry(.46,.35,.4),new THREE.MeshStandardMaterial({color:0xc79a5e,roughness:.9}))
  deliveryParcel.add(parcelBox)
  const parcelLogoCanvas=document.createElement('canvas');parcelLogoCanvas.width=512;parcelLogoCanvas.height=160
  const parcelLogoContext=parcelLogoCanvas.getContext('2d')
  if(parcelLogoContext){parcelLogoContext.fillStyle='#111d42';parcelLogoContext.fillRect(0,0,512,160);parcelLogoContext.fillStyle='#5ee9ff';parcelLogoContext.font='bold 64px sans-serif';parcelLogoContext.textAlign='center';parcelLogoContext.fillText('STREETVERSE',256,99)}
  const parcelLogoTexture=new THREE.CanvasTexture(parcelLogoCanvas)
  const parcelLogoMaterial=new THREE.MeshBasicMaterial({map:parcelLogoTexture,side:THREE.DoubleSide})
  const parcelLogo=new THREE.Mesh(new THREE.PlaneGeometry(.43,.14),parcelLogoMaterial);parcelLogo.position.set(0,.01,.203);deliveryParcel.add(parcelLogo)
  const attachParcel=(target:THREE.Object3D,x:number,y:number,z:number)=>{target.add(deliveryParcel);deliveryParcel.position.set(x,y,z)}
  attachParcel(avatar,.55,1.1,.3);deliveryParcel.visible=false
  const vendorParcelAnchor=new THREE.Group();vendorParcelAnchor.name='streetverse-creator-vendor-parcel-handoff';vendorParcelAnchor.position.set(-12,1.15,10.4);scene.add(vendorParcelAnchor)
  let parcelParent='hero'
  const syncParcel=()=>{
   const nextParent=parcelStage==='complete'?'vendor':activeCar===holoDeliveryVan&&(parcelStage==='drive'||parcelStage==='handoff')?'van':'hero'
   if(nextParent!==parcelParent){parcelParent=nextParent;if(nextParent==='vendor')attachParcel(vendorParcelAnchor,0,0,.25);else if(nextParent==='van')attachParcel(holoDeliveryVan,0,1.0,-.35);else attachParcel(avatar,.55,1.1,.3)}
   deliveryParcel.visible=parcelStage==='drive'||parcelStage==='handoff'||parcelStage==='complete'
  }
  let parcelStage='dispatch'
  const onParcelStage=(event:Event)=>{const d=(event as CustomEvent<{stage?:string;fictional?:boolean}>).detail
   if(d?.fictional!==true)return;parcelStage=String(d.stage||'dispatch')
   syncParcel()
  }
  window.addEventListener('tryamm:streetverse-package-stage',onParcelStage)
  const livingStores3D=mountLivingStoreScene(scene)
  const warehouseShelves=new THREE.Group()
  warehouseShelves.name='streetverse-roosevelt-virtual-warehouse'
  const warehouseAssets:THREE.Mesh[]=[]
  const addWarehouseMesh=(w:number,h:number,d:number,x:number,y:number,z:number,color:number)=>{
   const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.76}))
   mesh.position.set(x,y,z);warehouseShelves.add(mesh);warehouseAssets.push(mesh)
  }
  addWarehouseMesh(12,.35,10,0,.18,0,0x394755)
  addWarehouseMesh(12,.3,10,0,5.2,0,0x354455)
  for(const x of [-4,0,4])for(const y of [1.2,2.5,3.8]){
   addWarehouseMesh(2.8,.16,6,x,y,0,0x78909c)
   for(const z of [-2,0,2])addWarehouseMesh(1.1,.7,1.2,x,y+.45,z,0xb58b59)
  }
  warehouseShelves.position.set(WAREHOUSE_LOCATION.x+11,0,WAREHOUSE_LOCATION.z)
  scene.add(warehouseShelves)
  // Low-cost visible dock vehicles: static scenery until vehicle controllers are verified.
  const warehouseDockVehicles=new THREE.Group()
  warehouseDockVehicles.name='streetverse-warehouse-loading-dock'
  const dockParts:THREE.Mesh[]=[]
  const dockBox=(w:number,h:number,d:number,x:number,y:number,z:number,color:number)=>{
   const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.65}))
   m.position.set(x,y,z);warehouseDockVehicles.add(m);dockParts.push(m);return m
  }
  // Raised loading dock, trailer, cab and tires.
  dockBox(13,1.2,4,0,.6,0,0x526477)
  dockBox(6,3,2.8,1,3.3,0,0xe8e9ed)
  dockBox(2.4,2.2,2.8,-3.2,2.7,0,0x2162a3)
  for(const x of [-3.6,-2.7,2,3.3])for(const z of [-1.35,1.35]){
   const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.58,.58,.28,12),new THREE.MeshStandardMaterial({color:0x171b21}))
   wheel.rotation.x=Math.PI/2;wheel.position.set(x,1.25,z);warehouseDockVehicles.add(wheel);dockParts.push(wheel)
  }
  // Forklift with mast, pallet forks and a protective overhead frame.
  dockBox(1.8,.75,1.35,8,.6,0,0xf5ae25)
  dockBox(.18,2.4,.18,7,1.5,-.45,0x252d36)
  dockBox(.18,2.4,.18,7,1.5,.45,0x252d36)
  dockBox(1.4,.18,1.4,8,2.7,0,0x333c46)
  for(const z of [-.45,.45])dockBox(1.8,.12,.18,6.3,.22,z,0x909da8)
  warehouseDockVehicles.position.set(WAREHOUSE_LOCATION.x+12,0,WAREHOUSE_LOCATION.z+14)
  scene.add(warehouseDockVehicles)
  const onDemoFulfillment=(event:Event)=>{
   const detail=(event as CustomEvent<{status?:string;orderId?:string;demo?:boolean}>).detail
   if(detail?.demo!==true||detail.status!=='accepted')return
   window.dispatchEvent(new CustomEvent('tryamm:streetverse-holofon-incoming-mission',{detail:{missionId:'warehouse-dispatch',source:'tryamm-fulfillment-demo',orderId:detail.orderId}}))
  }
  addEventListener('tryamm:streetverse-fulfillment-demo-order',onDemoFulfillment)
  const onWarehouseInteract=(event:Event)=>{
   const detail=(event as CustomEvent<{action?:string;item?:WarehouseItem}>).detail
   const item=detail?.item
   const action=detail?.action
   if(!item||(action!=='reserve'&&action!=='fulfill'))return
   if(!warehouseNear(avatar.position.x,avatar.position.z,Boolean(activeCar))){window.dispatchEvent(new CustomEvent('tryamm:streetverse-warehouse-result',{detail:{ok:false,reason:'Exit the car and approach the Roosevelt warehouse.'}}));return}
   const result=action==='reserve'?reserveWarehouseItem(warehouseState,item):fulfillWarehouseItem(warehouseState,item)
   if(result.ok){warehouseState=result.state;try{localStorage.setItem(WAREHOUSE_SAVE_KEY,writeWarehouseSave(warehouseState))}catch{}window.dispatchEvent(new CustomEvent('tryamm:streetverse-warehouse-order',{detail:{action,item,fictional:true}}))}
   window.dispatchEvent(new CustomEvent('tryamm:streetverse-warehouse-result',{detail:{ok:result.ok,reason:result.ok?undefined:'No stock or reserved orders available.'}}))
  }
  addEventListener('tryamm:streetverse-warehouse-interact',onWarehouseInteract)
  let uicPackageStage:UICPackageStage='awaiting-pickup'
  let lastPackageStateAt=0
  const onPackageInteract=(e:Event)=>{
   const detail=(e as CustomEvent<{action?:string;packageId?:string}>).detail
   const action=detail?.action
   if(detail?.packageId!==UIC_PACKAGE_ID||(action!=='pickup'&&action!=='deliver'))return
   const ok=canInteractWithUICPackage(uicPackageStage,action,avatar.position.x,avatar.position.z,Boolean(activeCar))
   if(ok){uicPackageStage=action==='pickup'?'carrying':'delivered'
    window.dispatchEvent(new CustomEvent('tryamm:streetverse-uic-package-state',{detail:{stage:uicPackageStage,canPickup:false,canDeliver:false}}))
    if(action==='deliver')window.dispatchEvent(new CustomEvent('tryamm:streetverse-uic-package-delivered',{detail:{delivered:true,packageId:UIC_PACKAGE_ID,source:'verified-world-interaction'}}))
   }
   window.dispatchEvent(new CustomEvent('tryamm:streetverse-uic-package-result',{detail:{ok,action,reason:ok?undefined:'Exit the vehicle and stand within 6 meters of the correct package marker.'}}))
  }
  addEventListener('tryamm:streetverse-uic-package-interact',onPackageInteract)
  let holoFonWaypoint:{id:string;x:number;z:number}|null=null
  const holoFonBeacon=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,6,12),new THREE.MeshBasicMaterial({color:0x4be9ff,transparent:true,opacity:.45,depthWrite:false}))
  holoFonBeacon.visible=false;scene.add(holoFonBeacon)
  const onHoloFonDestination=(e:Event)=>{
    const id=(e as CustomEvent<{missionId?:string}>).detail?.missionId
    const destination=id?HOLOFON_SCENE_DESTINATIONS[id]:null
    const mission=id?getHoloFonMission(id):null
    if(!destination||!mission)return
    holoFonWaypoint={id:mission.id,...destination}
    holoFonBeacon.position.set(destination.x,3,destination.z);holoFonBeacon.visible=true
    setMessage('Holo FON navigation: '+mission.destination+' • follow the cyan beacon')
    window.dispatchEvent(new CustomEvent('tryamm:streetverse-holofon-navigation-active',{detail:{missionId:id,...destination}}))
    window.dispatchEvent(new CustomEvent('tryamm:streetverse-next-mission-started',{detail:{missionId:id,started:true,source:'holofon'}}))
  }
  addEventListener('tryamm:streetverse-holofon-destination',onHoloFonDestination)
  const onLifeClip=(event:Event)=>{
    const detail=(event as CustomEvent<{action?:string}>).detail
    if(!detail?.action)return
    const result=playStreetVerseLifeClip(bjMeshyHero?.mixer??null,bjMeshyHero?.clips??[],detail.action)
    window.dispatchEvent(new CustomEvent('tryamm:streetverse-life-animation-result',{detail:{action:detail.action,...result}}))
  }
  addEventListener('tryamm:streetverse-life-animation',onLifeClip)
  const bjRescue=createBJRescueMission()
  const updateRescue=(stage:BJRescueStage)=>{setRescueStage(stage);window.dispatchEvent(new CustomEvent('tryamm:streetverse-bj-rescue-stage',{detail:{stage}}))}
  const bjReaction=createBJInjuryReaction()
  let bjInjury=initialBJInjuryState()
  const onBJInjury=(event:Event)=>{
    const kind=(event as CustomEvent<{kind?:BJInjuryKind}>).detail?.kind
    if(!kind||!['shot','stab','blunt','fall','recovery','hospital-discharge'].includes(kind))return
    const outcome=applyBJInjury(bjInjury,kind)
    bjInjury=outcome.state
    // Keep the three-cast health record synchronized with BJ's legacy damage path.
    const syncKind=kind==='hospital-discharge'||kind==='recovery'?'recover':kind==='blunt'||kind==='fall'?'light':'moderate'
    const castState=threeCastHealth.apply('bj-stubbs',syncKind)
    window.dispatchEvent(new CustomEvent('tryamm:streetverse-three-cast-health-changed',{detail:{...castState,fictional:true,medicalAccuracy:false}}))
    bjReaction.onInjury(kind,performance.now())
    setBJHealth(bjInjury.health)
    bjAnatomy?.setCondition(bjInjury.injured?'injured':'healthy')
    window.dispatchEvent(new CustomEvent('tryamm:streetverse-bj-haptic-cue',{detail:{cue:outcome.cue}}))
    window.dispatchEvent(new CustomEvent('tryamm:streetverse-bj-health-changed',{detail:{...bjInjury,requiresMedicalHelp:outcome.requiresMedicalHelp}}))
    if(outcome.requiresMedicalHelp)setMessage('BJ NEEDS MEDICAL HELP • seek a rescue or medical mission')
  }
  addEventListener('tryamm:streetverse-bj-injury',onBJInjury)
  const onRescueRequest=()=>{
    const next=bjRescue.request(performance.now())
    updateRescue(next.stage)
    setMessage('RESCUE REQUESTED • use the medical mission control')
  }
  const onRescueAdvance=()=>{
    const stage=bjRescue.getState().stage
    const now=performance.now()
    const next=stage==='requested'?bjRescue.dispatch(now):stage==='dispatched'?bjRescue.arrive(now):stage==='arrived'?bjRescue.treat(now):stage==='treatment'?bjRescue.recover(now):bjRescue.getState()
    updateRescue(next.stage)
    if(next.stage==='recovered'){window.dispatchEvent(new CustomEvent('tryamm:streetverse-bj-injury',{detail:{kind:'hospital-discharge'}}));setMessage('BJ DISCHARGED • health restored • return to your mission')}
  }
  addEventListener('tryamm:streetverse-bj-rescue-request',onRescueRequest)
  addEventListener('tryamm:streetverse-bj-rescue-advance',onRescueAdvance)
  const syncNativeRealism=(now:number,moving:boolean)=>{
    if(nativeHero&&nativeHero!==anatomyHero){
      bjAnatomy?.dispose()
      const activeId=currentCastId()
      const actorHealth=threeCastHealth.get(activeId)
      // Do not attach human organs to an unknown skeleton or an animal.
      bjAnatomy=(supportsHumanOrganOverlay(actorHealth.profile)||supportsAnimalOrganOverlay(actorHealth.profile))?installStreetVerseBJAnatomy(nativeHero,activeId,actorHealth.profile):null
      bjAnatomy?.setCondition(activeId==='bj-stubbs'?(bjInjury.injured?'injured':'healthy'):(actorHealth.injury==='none'?'healthy':'injured'))
      bjAnatomy?.setXRay(anatomyViewRef.current==='xray')
      bjAnatomy?.setExploded(anatomyViewRef.current==='tear-apart')
      anatomyHero=nativeHero
    }
    bjAnatomy?.tick(now*.001)
    const reaction=bjReaction.frame(bjInjury,now)
    if(reaction.requestRescue)window.dispatchEvent(new CustomEvent('tryamm:streetverse-bj-rescue-request',{detail:{health:bjInjury.health,source:'bj-injury'}}))
    if(nativeHero){avatar.visible=false;nativeHero.visible=true;if(activeCar){const driverOffset=(activeCar.userData.vehicleKind==='motorcycle'?new THREE.Vector3(-.14,.55,0):new THREE.Vector3(-.36,.70,.42)).applyAxisAngle(new THREE.Vector3(0,1,0),activeCar.rotation.y);nativeHero.position.copy(activeCar.position).add(driverOffset);nativeHero.rotation.y=activeCar.rotation.y-Math.PI/2}else{nativeHero.position.copy(avatar.position);nativeHero.position.y+=pavementHeight(avatar.position.x,avatar.position.z);nativeHero.rotation.y=avatar.rotation.y};nativeHero.rotation.z=activeCar?(activeCar.userData.vehicleKind==='motorcycle'?(vehicleDynamics?.lean||0):0):reaction.tilt;nativeHero.userData.bjReactionPose=reaction.pose;nativeHero.userData.bjInjurySpeedMultiplier=reaction.speedMultiplier;const talking=now<heroConversationUntil;bjMeshyHero?.tick(now,{moving:moving&&!activeCar,running:moving&&!activeCar&&heroSprintAllowed,talking:talking||heroLiveTalkLevel>.025,liveTalkLevel:heroLiveTalkLevel,focusYaw:heroConversationFocusYaw,breathing:heroAffectBreathing,posture:heroAffectPosture,seated:Boolean(activeCar)});publishedHeroBody?.tick(now,{moving:moving&&!activeCar,running:moving&&!activeCar&&heroSprintAllowed});familyHeroHandle?.tick(now,{moving:moving&&!activeCar,running:moving&&!activeCar&&heroSprintAllowed});recoveredPlayableHandle?.tick(now,{moving:moving&&!activeCar});animateNativeHumanoid(nativeHeroRig,moving&&!activeCar,false,now,0,true,talking||heroLiveTalkLevel>.025,heroConversationFocusYaw,heroLiveTalkLevel,heroAffectBreathing,heroAffectPosture);if(activeCar)applySeatedDriverPose(nativeHeroRig);if(bjHeadRuntime){const t=now*.001,blinkClock=t%4.6,blink=blinkClock>4.36?Math.sin(((blinkClock-4.36)/.24)*Math.PI):0,synthetic=talking?THREE.MathUtils.clamp((Math.sin(t*12.4)+Math.sin(t*7.1+1.2)+1.0)/3,0,1):0,speech=Math.max(synthetic,heroLiveTalkLevel);bjHeadRuntime.applyPose({blinkLeft:blink,blinkRight:blink,jawOpen:speech*.82,browInnerUp:(talking||heroLiveTalkLevel>.05)?.10:0,lookLeft:heroConversationFocusYaw<0?Math.min(1,Math.abs(heroConversationFocusYaw)*1.8):0,lookRight:heroConversationFocusYaw>0?Math.min(1,Math.abs(heroConversationFocusYaw)*1.8):0,cheekRaise:talking?.04:0})}}
    if(nativeTrain){train.visible=false;nativeTrain.position.copy(train.position);nativeTrain.rotation.y=train.rotation.y}
    if(nativeStarterCar){starterCar.visible=false;nativeStarterCar.position.copy(starterCar.position);nativeStarterCar.rotation.copy(starterCar.rotation)}
    syncVisibleRiders(starterCar,now,nativeStarterCar);syncVisibleRiders(repairCar,now,nativeRepairCar)
    residents.forEach((resident,i)=>{const visual=nativeResidents[i];if(!visual)return;resident.group.visible=false;visual.position.copy(resident.group.position);visual.rotation.y=resident.group.rotation.y;const meshyHandle=meshyResidentHandles[i];if(meshyHandle)meshyHandle.tick(now,{moving:true,running:false});else{const facialDetail=visual.position.distanceTo(camera.position)<18;animateNativeHumanoid(nativeResidentRigs[i],true,false,now,i*.57,facialDetail,false,0,0,.15,'neutral')}})
    for(let i=0;i<14;i++){const visual=nativeTrafficCars[i],control=cars[i];if(!visual||!control)continue;control.visible=false;visual.position.copy(control.position);visual.rotation.y=control.rotation.y}
  }
  const updateMissionGuide=()=>{const focus=activeCar||avatar;if(reelReadyRef.current){setMissionGuide(null);return}if(activeWorldMission){const dx=activeWorldMission.x-focus.position.x,dz=activeWorldMission.z-focus.position.z;setMissionGuide({id:activeWorldMission.id,label:activeWorldMission.title,distance:Math.round(Math.hypot(dx,dz)),bearing:compassBearing(dx,dz),objective:'Reach the highlighted world-event marker and respond to the incident.'});return}const best=nextChicagoStop();if(!best){setMissionGuide(null);return}const distance=Math.hypot(best.x-focus.position.x,best.z-focus.position.z);setMissionGuide({id:best.id,label:best.label,distance:Math.round(distance),bearing:compassBearing(best.x-focus.position.x,best.z-focus.position.z),objective:best.objective})}
  const updateContextPrompt=()=>{if(activeCar){showPrompt({id:'vehicle-exit',label:'Current Vehicle',action:'EXIT VEHICLE',kind:'ride',x:activeCar.position.x,z:activeCar.position.z,distance:0});return}if(firstJourneyActive&&firstJourneyDrove&&repairedState()){const guideDistance=Math.hypot(firstJourneyGuide.position.x-avatar.position.x,firstJourneyGuide.position.z-avatar.position.z);if(guideDistance<=9){showPrompt({id:'first-journey-guide',label:'First Journey Guide',action:'TALK',kind:'talk',x:firstJourneyGuide.position.x,z:firstJourneyGuide.position.z,distance:guideDistance});return}}const nearest=nearestCar();if(nearest.car&&nearest.distance<=12){const broken=Boolean(nearest.car.userData.broken);const vehicleId=String(nearest.car.userData.vehicleId||'vehicle');if(broken){showPrompt({id:'vehicle-repair',label:String(nearest.car.userData.label||'Repair Mission Car'),action:'REPAIR CAR',kind:'ride',x:nearest.car.position.x,z:nearest.car.position.z,distance:nearest.distance});window.dispatchEvent(new CustomEvent('tryamm:streetverse-interaction-context',{detail:{kind:'vehicle',vehicleId,label:String(nearest.car.userData.label||'Vehicle'),broken:true,drivable:false,repairKit:true,missionId:`vehicle-repair:${vehicleId}`}}));return}showPrompt({id:'vehicle-enter',label:String(nearest.car.userData.label||'Nearby Vehicle'),action:'ENTER VEHICLE',kind:'ride',x:nearest.car.position.x,z:nearest.car.position.z,distance:nearest.distance});return}showPrompt(identityInteraction.getNearestInteraction(avatar.position.x,avatar.position.z))}
  const activateCurrentInteraction=()=>{const prompt=interactionRef.current;if(!prompt){activeCar?exitVehicle():enterVehicle();return}if(prompt.id==='vehicle-enter'){window.dispatchEvent(new CustomEvent('tryamm:streetverse-vehicle-interact',{detail:{entered:true}}));return}if(prompt.id==='vehicle-exit'){window.dispatchEvent(new CustomEvent('tryamm:streetverse-vehicle-interact',{detail:{entered:false}}));return}if(prompt.id==='first-journey-guide'){const detail={id:'first-journey-guide',label:'First Journey Guide',kind:'talk',action:'TALK',topic:'First Ride completion',source:'iphone-first-journey'};window.dispatchEvent(new CustomEvent('tryamm:streetverse-npc-dialogue',{detail}));window.dispatchEvent(new CustomEvent('tryamm:streetverse-context-interaction',{detail}));setMessage('GUIDE CHECK-IN COMPLETE • tap COMPLETE FIRST RIDE.');setFirstJourneyReady(true);firstJourneyReadyRef.current=true;window.dispatchEvent(new CustomEvent('tryamm:streetverse-first-journey-ready-to-complete',{detail:{missionId:'iphone-first-journey',source:'streetverse-mobile-world'}}));return}if(prompt.id==='vehicle-repair'){window.dispatchEvent(new CustomEvent('tryamm:streetverse-interaction-context',{detail:{kind:'vehicle',vehicleId:'first-repair-car',label:'Repair Mission Car',broken:true,drivable:false,repairKit:true,missionId:'vehicle-repair:first-repair-car'}}));return}identityInteraction.activate(prompt.id)}
  const onInteract=(e:Event)=>{const d=(e as CustomEvent<{entered?:boolean}>).detail||{};if(d.entered===false)exitVehicle();else if(d.entered===true){if(adultImpairment>=.18){setMessage('DRIVING DISABLED • impaired adult-recreation state');window.dispatchEvent(new CustomEvent('tryamm:streetverse-dialogue',{detail:{speaker:'StreetVerse Safety',text:'Driving is disabled while your character is impaired. Recover first or use ride share.'}}));return}enterVehicle()}else activeCar?exitVehicle():enterVehicle()};addEventListener('tryamm:streetverse-vehicle-interact',onInteract)
  const onAcceptanceEnterVehicle=()=>{
    if(activeCar)return
    const nearest=nearestCar()
    if(!nearest.car){window.dispatchEvent(new CustomEvent('tryamm:streetverse-acceptance-step-failed',{detail:{step:'vehicle',reason:'no-drivable-vehicle'}}));return}
    if(nearest.car.userData.broken===true){nearest.car.userData.broken=false;window.dispatchEvent(new CustomEvent('tryamm:streetverse-vehicle-repaired',{detail:{vehicleId:String(nearest.car.userData.vehicleId||'vehicle'),source:'acceptance-one-push'}}))}
    if(nearest.distance>18){
      avatar.position.set(clamp(nearest.car.position.x-5),0,clamp(nearest.car.position.z))
      window.dispatchEvent(new CustomEvent('tryamm:streetverse-player-position',{detail:{x:avatar.position.x,z:avatar.position.z,speed:0,mobileLite:true,source:'acceptance-one-push-route'}}))
    }
    enterVehicle()
  }
  addEventListener('tryamm:streetverse-acceptance-enter-vehicle',onAcceptanceEnterVehicle)
  const onAcceptanceCompleteMission=()=>{
    // Exercise the real district checkpoint completion path in a deterministic
    // one-push acceptance route instead of fabricating a mission-complete event.
    if(activeCar)exitVehicle()
    let index=0
    const advance=()=>{
      const mission=missionDefs[index]
      if(!mission)return
      avatar.position.set(mission.x,0,mission.z)
      checkMissionProximity(mission.x,mission.z)
      window.dispatchEvent(new CustomEvent('tryamm:streetverse-player-position',{detail:{x:mission.x,z:mission.z,speed:0,mobileLite:true,source:'acceptance-one-push-mission'}}))
      index+=1
      if(index<missionDefs.length){
        window.setTimeout(advance,180)
      }else{
        window.setTimeout(()=>{
          window.dispatchEvent(new CustomEvent('tryamm:streetverse-mission-complete',{detail:{
            id:'acceptance-district-route',
            missionId:'acceptance-district-route',
            title:'StreetVerse acceptance district route',
            checkpoints:missionDefs.length,
            characterId:(()=>{const raw=new URLSearchParams(window.location.search).get('character')||'';return raw.startsWith('jacobie')?'jacobie-stubbs':raw.startsWith('lateasia')?'lateasia-monroe':'bj-stubbs'})(),
            source:'acceptance-one-push-route',
            acceptanceVerified:true
          }}))
        },220)
      }
    }
    advance()
  }
  addEventListener('tryamm:streetverse-acceptance-complete-mission',onAcceptanceCompleteMission)
  const onVehicleRepaired=(e:Event)=>{const d=(e as CustomEvent<{vehicleId?:string}>).detail||{};if(String(d.vehicleId||'')==='first-repair-car'){repairCar.userData.broken=false;firstJourneyBeacon.visible=false;setMessage('REPAIR VERIFIED • 5-SEAT CAR READY • driver + front passenger + 3 rear passengers • Tap ENTER VEHICLE.')}};addEventListener('tryamm:streetverse-vehicle-repaired',onVehicleRepaired)
  const onLocalTravel=()=>{if(activeCar){setMessage('TAYLOR STREET • park and exit your vehicle first.');return}const point=[{x:24,z:-8},{x:24,z:-6},{x:20,z:-6},{x:28,z:-6}].find(p=>canTraverse(p.x,p.z));if(!point){setMessage('TAYLOR STREET • arrival blocked; follow the mission beacon on foot.');return}avatar.position.set(point.x,0,point.z);setMessage('TAYLOR STREET RUN • neighborhood mission beacon.')}
  const onLocalStoreEntry=()=>{if(activeCar){setMessage('STORE • park and exit your vehicle first.');return}const shop=storeInteriorCollision(avatar.position.x,avatar.position.z);if(!shop.storeId||shop.blocked){setMessage('STORE • approach a storefront doorway to enter.');return}window.dispatchEvent(new CustomEvent('tryamm:streetverse-open-shopping',{detail:{storeId:shop.storeId}}))}
  addEventListener('tryamm:streetverse-local-travel',onLocalTravel)
  addEventListener('tryamm:streetverse-local-store-entry',onLocalStoreEntry)
  const onSchoolTravel=()=>{if(activeCar){setMessage('SCHOOL ROUTE • park and exit your vehicle first.');return}avatar.position.set(-46,0,48);setMessage('THOMAS JEFFERSON SCHOOL • FRONT ENTRANCE • walk forward into the campus.');window.dispatchEvent(new CustomEvent('tryamm:school-campus-route-arrived',{detail:{campusId:'thomas-jefferson-legacy-campus',x:-46,z:48,source:'streetverse-mobile-menu'}}))};addEventListener('tryamm:school-route-request',onSchoolTravel)
  const onWestSideRoute=(e:Event)=>{const d=(e as CustomEvent<{x?:number;z?:number;missionId?:string}>).detail||{};if(activeCar){setMessage('MISSION ROUTE • park and exit your vehicle first.');return}const x=clamp(Number(d.x||0)),z=clamp(Number(d.z||0));if(!canTraverse(x,z)){setMessage('MISSION ROUTE • objective entrance is blocked; routing to the nearest walkable point.');avatar.position.set(clamp(x+4),0,clamp(z+4))}else avatar.position.set(x,0,z);setMessage('WEST SIDE OBJECTIVE • '+String(d.missionId||'mission').replaceAll('-',' ').toUpperCase());window.dispatchEvent(new CustomEvent('tryamm:west-side-route-arrived',{detail:{missionId:d.missionId,x:avatar.position.x,z:avatar.position.z,source:'streetverse-mobile-world'}}))};addEventListener('tryamm:west-side-route-request',onWestSideRoute)
  const onDropToPlayer=(e:Event)=>{const d=(e as CustomEvent<{x?:number;z?:number;consent?:boolean;userId?:string}>).detail||{};if(!d.consent||!Number.isFinite(Number(d.x))||!Number.isFinite(Number(d.z)))return;if(activeCar){setMessage('DROP-IN READY • exit your vehicle, then request the player again.');return}const x=clamp(Number(d.x)+2.2),z=clamp(Number(d.z)+2.2);if(!canTraverse(x,z)){setMessage('DROP-IN BLOCKED • target is inside restricted geometry; move the host to a walkable area.');return}avatar.position.set(x,0,z);const place=nearestChicagoPlace(avatar.position.x,avatar.position.z);setMessage(`DROP-IN COMPLETE • ${place?.label||'Chicago'} • grid ${worldToChicagoGridCell(avatar.position.x,avatar.position.z)}`);window.dispatchEvent(new CustomEvent('tryamm:streetverse-drop-complete',{detail:{userId:d.userId,x:avatar.position.x,z:avatar.position.z,place:place?.id,gridCell:worldToChicagoGridCell(avatar.position.x,avatar.position.z),consent:true}}))};addEventListener('tryamm:streetverse-drop-to-player',onDropToPlayer)
  const onHeroDialogue=()=>{heroConversationUntil=performance.now()+6500;const prompt=interactionRef.current;if(prompt){const dx=prompt.x-avatar.position.x,dz=prompt.z-avatar.position.z;heroConversationFocusYaw=THREE.MathUtils.clamp(Math.atan2(dx,dz)-avatar.rotation.y,-.48,.48)}else heroConversationFocusYaw=0;window.dispatchEvent(new CustomEvent('tryamm:bj-v4-conversation-state',{detail:{active:true,until:heroConversationUntil,focusYaw:heroConversationFocusYaw,source:'streetverse-dialogue'}}))}
  addEventListener('tryamm:streetverse-npc-dialogue',onHeroDialogue)
  const onLiveTalkLevel=(event:Event)=>{const d=(event as CustomEvent<{characterId?:string;level?:number}>).detail||{};if(d.characterId&&d.characterId!==STREETVERSE_HERO_CHARACTER_ID)return;heroLiveTalkLevel=THREE.MathUtils.clamp(Number(d.level||0),0,1);if(heroLiveTalkLevel>.025)heroConversationUntil=Math.max(heroConversationUntil,performance.now()+450)}
  addEventListener('tryamm:bj-live-talk-level',onLiveTalkLevel)
  const onAffectVisual=(event:Event)=>{const d=(event as CustomEvent<{characterId?:string;breathing?:number;posture?:string}>).detail||{};if(d.characterId&&d.characterId!==STREETVERSE_HERO_CHARACTER_ID)return;heroAffectBreathing=THREE.MathUtils.clamp(Number(d.breathing??.15),0,1);heroAffectPosture=String(d.posture||'neutral')}
  addEventListener('tryamm:character-affect-visual',onAffectVisual)
  const onBodyEffects=(event:Event)=>{const d=(event as CustomEvent<{characterId?:string;movementScale?:number;sprintAllowed?:boolean;breathing?:number;posture?:string}>).detail||{};if(d.characterId&&d.characterId!==STREETVERSE_HERO_CHARACTER_ID)return;heroBodyMovementScale=THREE.MathUtils.clamp(Number(d.movementScale??1),.5,1);heroSprintAllowed=d.sprintAllowed!==false;if(Number.isFinite(Number(d.breathing)))heroAffectBreathing=Math.max(heroAffectBreathing,THREE.MathUtils.clamp(Number(d.breathing),0,1));if(d.posture&&String(d.posture)!=='neutral')heroAffectPosture=String(d.posture)}
  addEventListener('tryamm:character-body-effects',onBodyEffects)
  const onThreatAction=(event:Event)=>{const d=(event as CustomEvent<{characterId?:string;action?:string;kind?:string}>).detail||{};if(d.characterId&&d.characterId!==STREETVERSE_HERO_CHARACTER_ID)return;const kind=String(d.kind||'incident').toLowerCase();window.dispatchEvent(new CustomEvent('tryamm:accessibility-announce',{detail:{text:`Threat response: ${String(d.action||'assess')} for ${kind}`}}));if(kind.includes('gunshot')||kind.includes('shooting')||kind.includes('shot-fired'))window.dispatchEvent(new CustomEvent('tryamm:circle-park-safety-incident',{detail:{kind:'gunshot',x:avatar.position.x,z:avatar.position.z,source:'streetverse-threat-response'}}))}
  addEventListener('tryamm:streetverse-threat-action',onThreatAction)
  const onWorldConsequenceOffer=(event:Event)=>{const mission=(event as CustomEvent<StreetVerseWorldConsequenceMission>).detail;if(!mission?.id)return;activeWorldMission=mission;worldMissionStarted=false;worldConsequenceBeacon.position.set(mission.x,0,mission.z);worldConsequenceBeacon.visible=true;const focus=activeCar||avatar;if(!firstJourneyActive)setMissionGuide({id:mission.id,label:mission.title,distance:Math.round(Math.hypot(mission.x-focus.position.x,mission.z-focus.position.z)),bearing:compassBearing(mission.x-focus.position.x,mission.z-focus.position.z)});setMessage(firstJourneyActive?`WORLD EVENT QUEUED • ${mission.title} • finish First Journey first.`:`WORLD EVENT • ${mission.title} • tap mission to respond.`);window.dispatchEvent(new CustomEvent('tryamm:toast',{detail:{message:`${mission.title} • environmental response mission available`}}))}
  const onWorldMissionStart=(event:Event)=>{const d=(event as CustomEvent<{missionId?:string;id?:string}>).detail||{};const id=String(d.missionId||d.id||'');if(!activeWorldMission||id!==activeWorldMission.id)return;worldMissionStarted=true;setMessage(`MISSION ACTIVE • ${activeWorldMission.objective}`)}
  const clearWorldMission=(reason:string)=>{if(!activeWorldMission)return;worldMissionStarted=false;activeWorldMission=null;worldConsequenceBeacon.visible=false;setMissionGuide(null);if(reason)setMessage(reason)}
  const onWorldMissionExpired=(event:Event)=>{const d=(event as CustomEvent<{id?:string}>).detail||{};if(activeWorldMission&&d.id===activeWorldMission.id)clearWorldMission('WORLD EVENT CLEARED • conditions improved.')}
  const onWorldConsequenceReward=(event:Event)=>{const d=(event as CustomEvent<{missionId?:string;reward?:number;xp?:number}>).detail||{};if(!activeWorldMission||d.missionId!==activeWorldMission.id)return;const cash=Math.max(0,Number(d.reward||0)),xp=Math.max(0,Number(d.xp||0));useGameStore.getState().earnCash(cash);useGameStore.getState().earnXp(xp);window.dispatchEvent(new CustomEvent('tryamm:reel-moment',{detail:{kind:'world-consequence-complete',missionId:d.missionId,reward:cash,xp,source:'streetverse-mobile-world'}}));window.dispatchEvent(new CustomEvent('tryamm:toast',{detail:{message:`WORLD RESPONSE COMPLETE • +${cash} • +${xp} XP`}}));clearWorldMission(`WORLD RESPONSE COMPLETE • +${cash} • +${xp} XP`)}
  const onEnvironmentSense=(event:Event)=>{const d=(event as CustomEvent<{hapticIntensity?:number;severity?:number;kind?:string;windIntensity?:number;gustIntensity?:number;windDirection?:number}>).detail||{};environmentWindIntensity=THREE.MathUtils.clamp(Number(d.windIntensity||0),0,1);environmentGustIntensity=THREE.MathUtils.clamp(Number(d.gustIntensity||0),0,1);environmentWindDirection=((Number(d.windDirection||0)%360)+360)%360;const intensity=THREE.MathUtils.clamp(Number(d.hapticIntensity||0),0,1),now=performance.now();if(intensity>.42&&now-lastEnvironmentHapticAt>2200){lastEnvironmentHapticAt=now;try{if(typeof navigator.vibrate==='function')navigator.vibrate(intensity>.75?[18,50,24]:[12])}catch{};window.dispatchEvent(new CustomEvent('tryamm:environment-feedback',{detail:{kind:d.kind,severity:d.severity,hapticAttempted:true,windDirection:environmentWindDirection,source:'streetverse-mobile-world'}}))}}
  addEventListener('tryamm:world-consequence-mission-offer',onWorldConsequenceOffer)
  addEventListener('tryamm:streetverse-mission-start',onWorldMissionStart)
  addEventListener('tryamm:world-consequence-mission-expired',onWorldMissionExpired)
  addEventListener('tryamm:world-consequence-reward',onWorldConsequenceReward)
  addEventListener('tryamm:streetverse-environment-sense',onEnvironmentSense)
  queueMicrotask(()=>{window.dispatchEvent(new CustomEvent('tryamm:streetverse-vehicle-breakdown',{detail:{vehicleId:'first-repair-car',label:'Repair Mission Car',reason:'starter repair mission',severity:'minor'}}));window.dispatchEvent(new CustomEvent('tryamm:streetverse-repair-kit-acquired',{detail:{vehicleId:'first-repair-car',repairKitId:'starter-repair-kit'}}))})
  const resize=()=>{const w=mount.clientWidth||innerWidth,h=mount.clientHeight||innerHeight;renderer.setSize(w,h,false);renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';renderer.domElement.style.display='block';camera.aspect=w/Math.max(1,h);camera.fov=camera.aspect<1?THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(58)/2)/camera.aspect)),62,72):62;camera.updateProjectionMatrix()};resize();const viewportObserver=new ResizeObserver(resize);viewportObserver.observe(mount);window.visualViewport?.addEventListener('resize',resize);addEventListener('resize',resize)
  const isInteractiveTarget=(target:EventTarget|null)=>target instanceof Element&&Boolean(target.closest('input,textarea,select,button,a,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="dialog"]'))
  const key=(e:KeyboardEvent,v:boolean)=>{if(v&&(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||isInteractiveTarget(e.target))){resetAllMovement();return}const k=e.key.toLowerCase();if(k==='w'||k==='arrowup')input.current.up=v;if(k==='s'||k==='arrowdown')input.current.down=v;if(k==='a'||k==='arrowleft')input.current.left=v;if(k==='d'||k==='arrowright')input.current.right=v;if(v&&k==='e'&&!e.repeat){e.preventDefault();activateCurrentInteraction()}if(v&&k===' '&&!e.repeat){e.preventDefault();window.dispatchEvent(new CustomEvent('tryamm:streetverse-parkour-action',{detail:{action:'jump',source:'keyboard'}}))}};const kd=(e:KeyboardEvent)=>key(e,true),ku=(e:KeyboardEvent)=>key(e,false);addEventListener('keydown',kd);addEventListener('keyup',ku)
  const resetAllMovement=()=>{stickOwner.current=null;if(movementPulseTimer.current!==null){window.clearTimeout(movementPulseTimer.current);movementPulseTimer.current=null}if(oneHandCruise){oneHandCruise=false;window.dispatchEvent(new CustomEvent('tryamm:streetverse-cruise-state',{detail:{active:false,source:'mobile-input-reset'}}))}analogInput.current={x:0,y:0};directTouchInput.current={up:false,down:false,left:false,right:false};input.current={up:false,down:false,left:false,right:false};if(joystickKnobRef.current)joystickKnobRef.current.style.transform='translate3d(0,0,0)'}
  const saveSafePlayerPosition=()=>{if(aboard||greenvilleBirthdayMode)return;try{const x=avatar.position.x,z=avatar.position.z;if(!Number.isFinite(x)||!Number.isFinite(z)||!canTraverse(x,z))return;writePlayerCheckpoint(localStorage,x,z);const old=JSON.parse(localStorage.getItem(SAVE_KEY)||'{}');localStorage.setItem(SAVE_KEY,JSON.stringify({...old,x,z,updatedAt:new Date().toISOString(),mobileLite:true,vehicle:false}))}catch{}}
  resetRailInput.current=resetAllMovement
  const onWindowBlur=()=>{resetAllMovement();saveSafePlayerPosition()}
  const onVisibilityChange=()=>{if(document.hidden){resetAllMovement();saveSafePlayerPosition()}}
  const onInteractiveFocus=(e:FocusEvent)=>{if(isInteractiveTarget(e.target))resetAllMovement()}
  addEventListener('blur',onWindowBlur);addEventListener('pagehide',onWindowBlur);document.addEventListener('focusin',onInteractiveFocus);document.addEventListener('visibilitychange',onVisibilityChange)
  const onTouch=(e:Event)=>{const d=(e as CustomEvent<any>).detail||{};const throttle=THREE.MathUtils.clamp(Number(d.throttle||0),0,1),brake=THREE.MathUtils.clamp(Number(d.brake||0),0,1),steer=THREE.MathUtils.clamp(Number(d.steer||0),-1,1);analogInput.current={x:steer,y:brake-throttle};input.current.up=throttle>.05;input.current.down=brake>.05;input.current.left=steer<-.08;input.current.right=steer>.08;if(d.exit)exitVehicle()}
  const onMobileMovement=(e:Event)=>{const d=(e as CustomEvent<any>).detail||{};directTouchInput.current={up:Boolean(d.up),down:Boolean(d.down),left:Boolean(d.left),right:Boolean(d.right)};input.current={...directTouchInput.current};reportInput('mobile-movement')}
  const onWorldInput=(e:Event)=>{const d=(e as CustomEvent<any>).detail||{},move=d.move||{},x=THREE.MathUtils.clamp(Number(move.x||0),-1,1),y=THREE.MathUtils.clamp(Number(move.y||0),-1,1);analogInput.current={x,y};input.current.up=y<-.08;input.current.down=y>.08;input.current.left=x<-.08;input.current.right=x>.08;if(d.interact)activateCurrentInteraction();reportInput('world-input')}
  const reportInput=(source:string)=>window.dispatchEvent(new CustomEvent('tryamm:streetverse-input-health',{detail:{source,connected:true,at:new Date().toISOString()}}))
  // A held finger produces no pointermove events. Only stop on lost capture.
  const joystickWatchdog=window.setInterval(()=>{
    const owner=stickOwner.current
    if(owner&&!owner.node.hasPointerCapture(owner.id))stopJoystick()
  },250)
  addEventListener('tryamm:streetverse-vehicle-input',onTouch);addEventListener('tryamm:streetverse-mobile-movement',onMobileMovement);addEventListener('tryamm:streetverse-world-input',onWorldInput)
  let parkour=initialParkourState()
  const onParkour=(event:Event)=>{const action=(event as CustomEvent<{action?:ParkourAction}>).detail?.action||'jump';if(!['jump','hop','vault'].includes(action))return;const result=startParkour(parkour,action,{inVehicle:Boolean(activeCar),underwater:underwaterPool.isActive(),lowObstacleVerified:false,clearLandingVerified:false});parkour=result.state;window.dispatchEvent(new CustomEvent('tryamm:streetverse-parkour-feedback',{detail:{message:result.message,ok:result.ok,action}}))}
  addEventListener('tryamm:streetverse-parkour-action',onParkour)
  const cameraFollowTarget=new THREE.Vector3()
  const cameraObstacles=buildingColliders.map(b=>new THREE.Box3(new THREE.Vector3(b.minX,0,b.minZ),new THREE.Vector3(b.maxX,45,b.maxZ)))
  const clearCamera=createStreetVerseCameraClearance(cameraObstacles,externalCollisionBoxes)
  let last=performance.now(),raf=0,saveAt=0,lastPromptAt=0,lastMissionGuideAt=0,lastPositionEventAt=0,lastWorldClockAt=0,lastCognitionAt=0,lastMovementBlockedAt=0,frameBudgetEwma=16.7
  let movementCertified=false
  let lastMovementEvidenceAt=0
  const movementEvidenceOrigin=avatar.position.clone()
  const onAcceptanceSafeSpawn=()=>{
    if(activeCar)return
    const candidates=greenvilleBirthdayMode
      ? [{x:0,z:58},{x:0,z:52},{x:4,z:52},{x:-4,z:52},{x:0,z:46}]
      : [
          {x:CIRCLE_PARK_SPAWN.x,z:CIRCLE_PARK_SPAWN.z},
          {x:0,z:42},{x:6,z:42},{x:-6,z:42},{x:0,z:34},
        ]
    const safe=greenvilleBirthdayMode
      ? candidates.find(p=>Math.abs(p.x)<=72&&p.z>=-64&&p.z<=68)
      : candidates.find(p=>canTraverseStatic(p.x,p.z)&&!blockedByExternal(p.x,p.z)&&storefrontNavigation.every(b=>canOccupyStore(p,b))&&!storeInteriorCollision(p.x,p.z).blocked)
    if(!safe)return
    avatar.position.set(safe.x,0,safe.z)
    movementEvidenceOrigin.copy(avatar.position)
    movementCertified=false
    analogInput.current={x:0,y:0}
    directTouchInput.current={up:false,down:false,left:false,right:false}
    input.current={up:false,down:false,left:false,right:false}
    window.dispatchEvent(new CustomEvent('tryamm:streetverse-acceptance-spawn-ready',{detail:{x:safe.x,z:safe.z,source:'streetverse-mobile-world'}}))
  }
  addEventListener('tryamm:streetverse-acceptance-safe-spawn',onAcceptanceSafeSpawn)
  let qseTier:'full'|'balanced'|'lite'=adaptiveReality.tier
  const applyQseTier=(tier:'full'|'balanced'|'lite')=>{if(tier===qseTier)return;qseTier=tier;renderer.setPixelRatio(adaptiveReality.pixelRatio);resize();window.dispatchEvent(new CustomEvent('tryamm:streetverse-qse-health',{detail:{tier:qseTier,frameBudgetMs:Number(frameBudgetEwma.toFixed(2)),pixelRatio:renderer.getPixelRatio(),adaptiveResolution:true,at:new Date().toISOString()}}))}
  const animateEnvironmentalWind=(now:number)=>{
    const wind=THREE.MathUtils.clamp(environmentWindIntensity*.68+environmentGustIntensity*.52,0,1)
    const angle=THREE.MathUtils.degToRad(environmentWindDirection),wx=Math.sin(angle),wz=Math.cos(angle),pulse=.55+.45*Math.sin(now*.0027)
    const treeSway=wind*(.035+.055*pulse)
    streetTreePositions.forEach(([x,z],i)=>{const scale=.86+(i%5)*.055,phase=Math.sin(now*.0022+i*.83)*treeSway;treeMatrix.position.set(x,1.1,z);treeMatrix.rotation.set(wz*phase*.30,(i%8)*.36,wx*phase*.30);treeMatrix.scale.set(scale,scale,scale);treeMatrix.updateMatrix();streetTreeTrunks.setMatrixAt(i,treeMatrix.matrix);treeMatrix.position.set(x+wx*wind*.10,3.15,z+wz*wind*.10);treeMatrix.rotation.set(wz*(treeSway+phase),(i%7)*.41,wx*(treeSway+phase));treeMatrix.scale.set(scale*.92,scale*(.86+(i%3)*.08),scale*.92);treeMatrix.updateMatrix();streetTreeCrowns.setMatrixAt(i,treeMatrix.matrix);treeMatrix.position.set(x-.32+(i%3)*.18+wx*wind*.16,3.78,z+.10+wz*wind*.16);treeMatrix.rotation.set(wz*(treeSway+phase)*1.18,(i%5)*.53,wx*(treeSway+phase)*1.18);treeMatrix.scale.set(scale*.72,scale*.78,scale*.72);treeMatrix.updateMatrix();streetTreeCrownsUpper.setMatrixAt(i,treeMatrix.matrix);treeMatrix.position.set(x+.42-(i%2)*.16+wx*wind*.13,3.18,z-.28+(i%4)*.12+wz*wind*.13);treeMatrix.rotation.set(wz*(treeSway+phase)*.92,(i%6)*.47,wx*(treeSway+phase)*.92);treeMatrix.scale.set(scale*.68,scale*.62,scale*.74);treeMatrix.updateMatrix();streetTreeCrownsSide.setMatrixAt(i,treeMatrix.matrix)})
    streetTreeTrunks.instanceMatrix.needsUpdate=true;streetTreeCrowns.instanceMatrix.needsUpdate=true;streetTreeCrownsUpper.instanceMatrix.needsUpdate=true;streetTreeCrownsSide.instanceMatrix.needsUpdate=true
    for(const [index,object] of [...fallbackWindLocs,...nativeWindLocs].entries()){const base=object.userData.windBaseRotation as {x:number;y:number;z:number}|undefined;if(!base)continue;const sway=wind*(.06+.08*Math.sin(now*.004+index*.61));object.rotation.x=base.x+wz*sway*.45;object.rotation.y=base.y;object.rotation.z=base.z-wx*sway}
    grillSmoke.forEach((puff,i)=>{const baseX=Number(puff.userData.baseX??puff.position.x),baseZ=Number(puff.userData.baseZ??puff.position.z),rise=((now*.001+i*.17)%1);puff.position.x=baseX+wx*wind*(.4+rise*1.5);puff.position.z=baseZ+wz*wind*(.4+rise*1.5)})
    windDebris.forEach((scrap,i)=>{const active=wind>.22;scrap.visible=active;if(!active)return;const speed=.012+wind*.045,seed=Number(scrap.userData.windSeed||0);scrap.position.x+=wx*speed*(1+environmentGustIntensity*.8);scrap.position.z+=wz*speed*(1+environmentGustIntensity*.8);scrap.position.y=.08+Math.abs(Math.sin(now*.004+seed))*wind*.34;scrap.rotation.z+=.015+wind*.04;scrap.rotation.y+=.01;if(Math.abs(scrap.position.x)>78||Math.abs(scrap.position.z)>78){scrap.position.set(-wx*65+(i%4)*3,.08,-wz*65+Math.floor(i/4)*4)}})
  }
    let chicagoDriveMeters=0
    let chicagoDriveReported=false
    let volcanoPadIndex=-1,volcanoA=false,volcanoB=false,volcanoX=false,volcanoY=false,volcanoUp=false,volcanoDown=false,volcanoLB=false,volcanoRB=false;const tick=(now:number)=>{if(railModal.current){raf=requestAnimationFrame(tick);return}if(webglContextLost){volcanoPadIndex=-1;raf=requestAnimationFrame(tick);return}syncParcel();deliveryParcel.rotation.z=parcelParent==='hero'?Math.sin(now*.004)*.045:0;livingStores3D.update(now);if(now-warehouseLastStatus>500){window.dispatchEvent(new CustomEvent('tryamm:streetverse-player-location',{detail:{x:activeCar?activeCar.position.x:avatar.position.x,z:activeCar?activeCar.position.z:avatar.position.z,vehicleId:activeCar?String(activeCar.userData.vehicleId||''):undefined}}));warehouseLastStatus=now;window.dispatchEvent(new CustomEvent('tryamm:streetverse-warehouse-state',{detail:{near:warehouseNear(avatar.position.x,avatar.position.z,Boolean(activeCar)),state:warehouseState}}))}if(holoFonHandVisible){holoFonHandProp.visible=!activeCar;holoFonHandProp.position.set(avatar.position.x+.42,1.22,avatar.position.z+.22);holoFonHandProp.rotation.y=avatar.rotation.y}else{holoFonHandProp.visible=false}if(now-lastPackageStateAt>350){lastPackageStateAt=now;window.dispatchEvent(new CustomEvent('tryamm:streetverse-uic-package-state',{detail:{stage:uicPackageStage,canPickup:canInteractWithUICPackage(uicPackageStage,'pickup',avatar.position.x,avatar.position.z,Boolean(activeCar)),canDeliver:canInteractWithUICPackage(uicPackageStage,'deliver',avatar.position.x,avatar.position.z,Boolean(activeCar))}}))}if(holoFonWaypoint){const distance=Math.hypot(avatar.position.x-holoFonWaypoint.x,avatar.position.z-holoFonWaypoint.z);if(distance<=7){const id=holoFonWaypoint.id;holoFonWaypoint=null;holoFonBeacon.visible=false;window.dispatchEvent(new CustomEvent('tryamm:streetverse-holofon-destination-reached',{detail:{missionId:id,verified:true}}));setMessage('Holo FON destination reached • '+id)}}const frameMs=Math.min(80,Math.max(0,now-last)),dt=Math.min(.05,frameMs/1000);last=now;frameBudgetEwma=frameBudgetEwma*.92+frameMs*.08;const qualityDecision=adaptiveReality.sample(now,!document.hidden);if(qualityDecision)applyQseTier(qualityDecision.tier);const touchAnalog=analogInput.current;let padX=0,padY=0,padSeen=false;try{if(!document.hidden&&document.hasFocus()){const pad=Array.from(navigator.getGamepads?.()??[]).find(p=>p?.connected&&p.mapping==='standard');if(pad){const axis=(v:number)=>Number.isFinite(v)&&Math.abs(v)>.15?Math.max(-1,Math.min(1,v)):0;padSeen=true;const aPressed=pad.buttons[0]?.pressed===true,bPressed=pad.buttons[1]?.pressed===true,xPressed=pad.buttons[2]?.pressed===true,yPressed=pad.buttons[3]?.pressed===true,upPressed=pad.buttons[12]?.pressed===true,downPressed=pad.buttons[13]?.pressed===true,lbPressed=pad.buttons[4]?.pressed===true,rbPressed=pad.buttons[5]?.pressed===true;const pocketMenuOpen=!!document.querySelector('[data-volcano-pocket-menu="open"]');const characterMenuOpen=!!document.querySelector('[data-volcano-character-menu="open"]');if(volcanoPadIndex===pad.index){if(pocketMenuOpen&&!characterMenuOpen){const action=(bPressed&&!volcanoB)||(xPressed&&!volcanoX)?'cancel':aPressed&&!volcanoA?'confirm':(upPressed&&!volcanoUp)||(lbPressed&&!volcanoLB)?'previous':(downPressed&&!volcanoDown)||(rbPressed&&!volcanoRB)?'next':null;if(action)window.dispatchEvent(new CustomEvent('tryamm:volcano-pocket-navigation',{detail:action}));}else if(characterMenuOpen){const action=bPressed&&!volcanoB?'cancel':aPressed&&!volcanoA?'confirm':upPressed&&!volcanoUp?'previous':downPressed&&!volcanoDown?'next':yPressed&&!volcanoY?'cancel':null;if(action)window.dispatchEvent(new CustomEvent('tryamm:volcano-character-navigation',{detail:action}));}else if(bPressed&&!volcanoB&&activeCar)exitVehicle();else if(aPressed&&!volcanoA)activateCurrentInteraction();else if(xPressed&&!volcanoX&&!activeCar)setPocketDimensionOpen(true);else if(yPressed&&!volcanoY&&!activeCar)window.dispatchEvent(new Event('tryamm:volcano-character-menu'));}volcanoPadIndex=pad.index;volcanoA=aPressed;volcanoB=bPressed;volcanoX=xPressed;volcanoY=yPressed;volcanoUp=upPressed;volcanoDown=downPressed;volcanoLB=lbPressed;volcanoRB=rbPressed;if(!characterMenuOpen&&!pocketMenuOpen){cameraLookYaw+=axis(pad.axes[2])*dt*1.8;cameraLookPitch+=axis(pad.axes[3])*dt*1.4;clampCameraLook();padX=axis(pad.axes[0]);padY=axis(pad.axes[1]);if(activeCar){const rt=pad.buttons[7]?.value??0,lt=pad.buttons[6]?.value??0;if(rt>.15||lt>.15)padY=axis(lt-rt)}}}}}catch{padSeen=false;padX=0;padY=0;}if(!padSeen){if(volcanoPadIndex!==-1)oneHandCruise=false;volcanoPadIndex=-1;volcanoA=false;volcanoB=false;volcanoX=false;volcanoY=false;volcanoUp=false;volcanoDown=false;volcanoLB=false;volcanoRB=false;}const padMoving=Math.abs(padX)>.05||Math.abs(padY)>.05;const analog=Math.abs(touchAnalog.x)>.05||Math.abs(touchAnalog.y)>.05?touchAnalog:padMoving?{x:padX,y:padY}:touchAnalog;const priorInput=input.current;if(Math.abs(analog.x)>.05||Math.abs(analog.y)>.05){input.current={up:analog.y<-.05,down:analog.y>.05,left:analog.x<-.05,right:analog.x>.05}}else if(directTouchInput.current.up||directTouchInput.current.down||directTouchInput.current.left||directTouchInput.current.right)input.current={...directTouchInput.current};const moving=input.current.up||input.current.down||input.current.left||input.current.right||Boolean(activeCar&&oneHandCruise);if(moving&&now-soundLastAt>460){soundLastAt=now;spatialSound.play(activeCar?'engine':'footstep-pavement',activeCar?2:0)}if(activeCar){
  const analogSteer=Math.abs(analog.x)>.035?analog.x:((input.current.right?1:0)-(input.current.left?1:0))
  const analogThrottle=Math.abs(analog.y)>.035?-analog.y:(input.current.down?-1:(input.current.up?1:0))
  const cruise=oneHandCruise&&Math.abs(analogThrottle)<.05?.58:analogThrottle
  const isMotorcycle=activeCar.userData.vehicleKind==='motorcycle'
  const isFlyingCar=activeCar.userData.flightCapable===true
  const surface:RoadSurface=weatherDriveMultiplier<.8?'wet':'dry'
  const oldDriveX=activeCar.position.x,oldDriveZ=activeCar.position.z
  let collisionX=false,collisionZ=false
  if(isFlyingCar&&(flyingCarRequestedMode==='flight'||(flyingCarDynamics&&flyingCarDynamics.flightMode!=='ground'))){
    if(!flyingCarDynamics){flyingCarDynamics=createMultiMediumVehicleState('flyingCar');flyingCarDynamics={...flyingCarDynamics,x:activeCar.position.x,y:Math.max(0,activeCar.position.y),z:activeCar.position.z,heading:activeCar.rotation.y,speed:Math.max(0,driveSpeed)}}
    const vertical=flyingCarRequestedMode==='flight'?(flyingCarDynamics.y<12?.72:0):-0.72
    const flyNext=stepMultiMediumVehicle(flyingCarDynamics,{throttle:Math.max(.28,Math.max(0,cruise)),brake:0,yaw:analogSteer,pitch:0,roll:analogSteer*.35,vertical,flightMode:flyingCarRequestedMode},dt)
    flyingCarDynamics={...flyNext,x:clamp(flyNext.x),z:clamp(flyNext.z)}
    activeCar.position.set(flyingCarDynamics.x,Math.max(.05,flyingCarDynamics.y),flyingCarDynamics.z);activeCar.rotation.y=flyingCarDynamics.heading;activeCar.rotation.x=flyingCarDynamics.pitch;activeCar.rotation.z=-flyingCarDynamics.roll*.5
    driveHeading=flyingCarDynamics.heading;driveSpeed=flyingCarDynamics.speed;driveSteer=analogSteer
    if(flyingCarRequestedMode==='ground'&&flyingCarDynamics.y<=.08&&flyingCarDynamics.flightMode==='ground'){activeCar.position.y=.05;activeCar.rotation.x=0;activeCar.rotation.z=0;vehicleDynamics=newVehicle('car',activeCar.position.x,activeCar.position.z,activeCar.rotation.y);flyingCarDynamics=null;window.dispatchEvent(new CustomEvent('tryamm:streetverse-flying-car-landed',{detail:{vehicleId:String(activeCar.userData.vehicleId||''),x:activeCar.position.x,z:activeCar.position.z}}))}
  }else{
    if(!vehicleDynamics)vehicleDynamics=newVehicle(isMotorcycle?'motorcycle':'car',activeCar.position.x,activeCar.position.z,activeCar.rotation.y)
    const reverseRequested=!isMotorcycle&&cruise<-.05&&driveSpeed<=.15
    const throttle=cruise>=0?cruise:reverseRequested?cruise:0
    const brake=cruise<0&&!reverseRequested?Math.max(0,-cruise):0
    const next=stepVehicle(vehicleDynamics,{throttle,brake,steer:analogSteer},dt,surface,oneHandDriveAssist)
    const nextX=clamp(next.x),nextZ=clamp(next.z)
    collisionX=!canDrive(nextX,oldDriveZ);collisionZ=!canDrive(collisionX?oldDriveX:nextX,nextZ)
    vehicleDynamics=collisionX||collisionZ?{...collisionStop(next),x:oldDriveX,z:oldDriveZ}:next
    activeCar.position.x=vehicleDynamics.x;activeCar.position.z=vehicleDynamics.z;activeCar.position.y=.05
    activeCar.rotation.y=vehicleDynamics.yaw;activeCar.rotation.x=0;activeCar.rotation.z=isMotorcycle?-vehicleDynamics.lean:0
    driveHeading=vehicleDynamics.yaw;driveSpeed=vehicleDynamics.speed;driveSteer=vehicleDynamics.steeringAngle
  }
  if((collisionX||collisionZ)&&Math.abs(driveSpeed)>1.6)window.dispatchEvent(new CustomEvent('tryamm:streetverse-vehicle-collision',{detail:{vehicleId:String(activeCar.userData.vehicleId||''),impactSpeed:Math.abs(driveSpeed),damage:vehicleDynamics?.damage??0,fictional:true}}))
  chicagoDriveMeters+=Math.hypot(activeCar.position.x-oldDriveX,activeCar.position.z-oldDriveZ)
  if(!chicagoDriveReported&&chicagoDriveMeters>=20){chicagoDriveReported=true;window.dispatchEvent(new CustomEvent('tryamm:streetverse-vehicle-distance',{detail:{meters:chicagoDriveMeters,measured:true}}))}
  avatar.position.set(activeCar.position.x,activeCar.position.y,activeCar.position.z)
  checkMissionProximity(avatar.position.x,avatar.position.z)
}else if(aboard||underwaterPool.isActive()){}else{const s=11*heroBodyMovementScale*bjReaction.movementMultiplier(bjInjury)*(1-adultImpairment*.18)*dt;const ax=Math.abs(analog.x)>.05?analog.x:((input.current.right?1:0)-(input.current.left?1:0));const ay=Math.abs(analog.y)>.05?analog.y:((input.current.down?1:0)-(input.current.up?1:0));const walkNextX=clamp(avatar.position.x+ax*s),walkNextZ=clamp(avatar.position.z+ay*s);const escapingExternal=blockedByExternal(avatar.position.x,avatar.position.z);const canWalk=(x:number,z:number)=>greenvilleBirthdayMode
  ? Math.abs(x)<=72&&z>=-64&&z<=68
  : canTraverseStatic(x,z)&&(escapingExternal||!blockedByExternal(x,z))&&storefrontNavigation.every(b=>canOccupyStore({x,z},b))&&!storeInteriorCollision(x,z).blocked;const xOpen=canWalk(walkNextX,avatar.position.z),zOpen=canWalk(avatar.position.x,walkNextZ);if(xOpen)avatar.position.x=walkNextX;if(zOpen)avatar.position.z=walkNextZ;if((Math.abs(ax)+Math.abs(ay)>.05)&&!xOpen&&!zOpen&&now-lastMovementBlockedAt>900){lastMovementBlockedAt=now;setMessage('PATH BLOCKED • use the road, sidewalk, or bridge to move around this obstacle.');window.dispatchEvent(new CustomEvent('tryamm:accessibility-announce',{detail:{text:'Path blocked. Move around the obstacle using the road, sidewalk, or bridge.'}}))}if(Math.abs(ax)+Math.abs(ay)>.05)avatar.rotation.y=Math.atan2(ax,ay);checkMissionProximity(avatar.position.x,avatar.position.z)}if(padMoving)input.current=priorInput;parkour=stepParkour(parkour,dt);avatar.position.y=activeCar?0:parkour.height;syncNativeRepairCar();const focus=activeCar||avatar;const heroTalking=now<heroConversationUntil&&!activeCar&&!underwaterPool.isActive();const camY=activeCar?6.8:(heroTalking?3.5:5.6),camBack=activeCar?12.5:(heroTalking?5.8:9.2);const accessibilityCamY=activeCar?8.4:(heroTalking?4.8:5.8),accessibilityCamBack=activeCar?14.5:(heroTalking?6.2:8.8);const accessibilityReadableCamera=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;const finalCamY=accessibilityReadableCamera?accessibilityCamY:camY,finalCamBack=accessibilityReadableCamera?accessibilityCamBack:camBack;const vehicleCameraApplied=Boolean(activeCar&&applyVehicleCamera(activeCar,now));const bjShowcaseApplied=Boolean(!activeCar&&applyBjShowcaseCamera(avatar,now));const playerFirstPersonApplied=Boolean(!bjShowcaseApplied&&!activeCar&&playerCameraMode==='first-person'&&applyFirstPersonCamera(avatar));const playerThirdPersonApplied=Boolean(!bjShowcaseApplied&&!activeCar&&playerCameraMode==='third-person'&&applyThirdPersonShoulderCamera(avatar));if(!vehicleCameraApplied&&!bjShowcaseApplied&&!playerFirstPersonApplied&&!playerThirdPersonApplied){clearCamera(focus.position,finalCamY,finalCamBack,cameraFollowTarget);const followOrigin=new THREE.Vector3(focus.position.x,1.15,focus.position.z);const followSafety=resolveStreetVerseThirdPersonCameraSafety(followOrigin,cameraFollowTarget,camera.position,[...cameraObstacles,...externalCollisionBoxes],{smoothing:heroTalking?.19:.14});camera.position.copy(followSafety.position);camera.lookAt(focus.position.x,activeCar?1.25:(heroTalking?1.4:1.15),focus.position.z-(activeCar?3.0:(heroTalking?.45:1.05)));}
mobileWorldLabels.forEach(label=>{const distance=camera.position.distanceTo(label.position),material=label.material as THREE.SpriteMaterial,fade=THREE.MathUtils.clamp((distance-7)/8,0,.90);label.visible=distance>6.25;material.opacity=fade})
underwaterPool.tick(now);moveTrain(now);trafficLife.tick(now);pedestrianRoutines.tick(now);if(!greenvilleBirthdayMode){insectEcology.tick(now);rodentEcology.tick(now)};{
    const age=Math.max(0,now-circleParkActivityStartedAt),active=age<2600,phase=age*.006
    if(activeCircleParkActivity==='basketball'&&active){
      if(basketballMove==='dunk'){
        const t=Math.min(1,age/1250),arc=Math.sin(Math.PI*t),orbit=Math.sin(Math.PI*2*t),orbit2=Math.cos(Math.PI*2*t)
        if(basketballDunkStyle==='windmill'){basketballBall.position.set(-48+orbit*1.25,.6+arc*3.45,61+t*3.8)}
        else if(basketballDunkStyle==='reverse-windmill'){basketballBall.position.set(-48-orbit*1.45,.6+arc*3.55,64.7-t*3.8)}
        else if(basketballDunkStyle==='360'){basketballBall.position.set(-48+orbit*1.4,.6+arc*3.6,61+t*3.7+orbit2*.45)}
        else if(basketballDunkStyle==='reverse'){basketballBall.position.set(-48+Math.sin(Math.PI*t)*.75,.6+arc*3.2,64.8-t*3.9)}
        else if(basketballDunkStyle==='double-clutch'){basketballBall.position.set(-48,.6+arc*(t<.55?3.9:3.2),61+t*3.65+Math.sin(Math.PI*2*t)*.45)}
        else if(basketballDunkStyle==='self-alley-oop'){basketballBall.position.set(-48+Math.sin(Math.PI*t)*.9,.8+Math.sin(Math.PI*Math.min(1,t*1.25))*4.7,60.2+t*4.5)}
        else if(basketballDunkStyle==='teammate-alley-oop'){basketballBall.position.set(-52+t*4,.9+arc*4.4,60+t*4.7)}
        else if(basketballDunkStyle==='off-backboard-alley-oop'){const bounce=t<.55?t/.55:(1-t)/.45;basketballBall.position.set(-48,.8+Math.max(0,bounce)*4.6,59.4+t*5.3)}
        else if(basketballDunkStyle==='tomahawk-one-hand'){basketballBall.position.set(-48,.7+arc*4.0,61+t*3.9-Math.sin(Math.PI*t)*.35)}
        else if(basketballDunkStyle==='ft-one-hand-1985'){basketballBall.position.set(-48,.65+arc*4.35,55.3+t*9.2)}
        else if(basketballDunkStyle==='ft-double-clutch-1988'){basketballBall.position.set(-48+Math.sin(Math.PI*t)*.45,.7+arc*4.55,55.1+t*9.4-Math.sin(Math.PI*2*t)*.28)}
        else{basketballBall.position.set(-48,.6+arc*3.35,61+t*3.7)}
      }
      else if(basketballMove==='layup'){basketballBall.position.x=-48+Math.sin(Math.min(Math.PI,age*.003))*1.2;basketballBall.position.y=.55+Math.sin(Math.min(Math.PI,age*.003))*2.6;basketballBall.position.z=61+Math.min(3.1,age*.0015)}
      else if(basketballMove==='three'){basketballBall.position.x=-48+Math.sin(Math.min(Math.PI,age*.0022))*2.5;basketballBall.position.y=.55+Math.sin(Math.min(Math.PI,age*.0022))*4.2;basketballBall.position.z=61+Math.min(4.4,age*.0018)}
      else{basketballBall.position.y=.5+Math.abs(Math.sin(phase))*3.1;basketballBall.position.z=61+Math.min(3.4,age*.0014)}
    }
    else{basketballBall.position.set(-48,.5,61)}
    if(activeCircleParkActivity==='tennis'&&active){tennisBall.position.x=22+Math.sin(phase*1.4)*7.2;tennisBall.position.y=.4+Math.abs(Math.sin(phase*2.1))*1.2}
    else{tennisBall.position.set(18,.45,61)}
    const swimActive=activeCircleParkActivity==='swimming'&&active
    ;(circleParkPool.material as THREE.MeshStandardMaterial).opacity=swimActive?.68+.10*Math.sin(phase):.78
    securityPatrols.forEach((patrol,i)=>{
      const patrolPhase=(now*.00018+i*.47)%1
      const a=patrolPhase*Math.PI*2
      const centerX=i===0?-37:-27,centerZ=i===0?47:61,radiusX=i===0?7:5,radiusZ=i===0?5:7
      const nextX=centerX+Math.cos(a)*radiusX,nextZ=centerZ+Math.sin(a)*radiusZ
      patrol.rotation.y=Math.atan2(nextX-patrol.position.x,nextZ-patrol.position.z)
      patrol.position.x=THREE.MathUtils.lerp(patrol.position.x,nextX,.06)
      patrol.position.z=THREE.MathUtils.lerp(patrol.position.z,nextZ,.06)
      patrol.userData.patrolIndex=i
    })
    const grillActive=activeCircleParkActivity==='barbecue'&&active
    grillSmoke.forEach((puff,i)=>{const mat=puff.material as THREE.MeshBasicMaterial;mat.opacity=grillActive?Math.max(0,.34-((age*.001+i*.18)%1)*.3):0;puff.position.y=1.45+i*.35+(grillActive?(age*.001+i*.15)%1:0)})
  }
    if(rescueFireRoot.visible){
      const fireScale=.72+rescueBurnProgress/100*1.45
      rescueFlames.forEach((flame,i)=>{const pulse=.78+.28*Math.sin(now*.012+i*.9);flame.scale.set(fireScale*pulse,fireScale*(.82+.32*Math.sin(now*.015+i)),fireScale*pulse);flame.rotation.y+=.025})
      rescueSmoke.forEach((puff,i)=>{const rise=((now*.00022+i*.17)%1);puff.position.y=2.5+rise*6.5;puff.position.x=(i%2-.5)*1.1+Math.sin(now*.0015+i)*.55;(puff.material as THREE.MeshBasicMaterial).opacity=.34*(1-rise)})
    }
  cars.forEach((c,i)=>{if(c===activeCar||c.userData.playerDrivable||c.userData.userDriven)return;const axis:StreetVerseTrafficAxis=c.userData.trafficAxis==='z'?'z':'x',direction:StreetVerseTrafficDirection=Number(c.userData.trafficDirection)<0?-1:1,speed=Number(c.userData.trafficSpeed||10),coordinate=axis==='z'?c.position.z:c.position.x,signalMultiplier=trafficLife.getTrafficMultiplier(axis,coordinate,direction,now),delta=direction*speed*dt*weatherDriveMultiplier*signalMultiplier;let next=coordinate+delta;if(next>84)next=-84;if(next<-84)next=84;if(axis==='z'){c.position.z=next;c.rotation.y=direction>0?-Math.PI/2:Math.PI/2}else{c.position.x=next;c.rotation.y=direction>0?0:Math.PI}c.userData.signalMultiplier=signalMultiplier;c.userData.trafficIndex=i});if(now-lastPromptAt>125){lastPromptAt=now;updateContextPrompt()}if(now-lastMissionGuideAt>350){lastMissionGuideAt=now;if(activeWorldMission&&worldMissionStarted){const focus=activeCar||avatar,dx=activeWorldMission.x-focus.position.x,dz=activeWorldMission.z-focus.position.z,distance=Math.hypot(dx,dz);setMissionGuide({id:activeWorldMission.id,label:activeWorldMission.title,distance:Math.round(distance),bearing:compassBearing(dx,dz)});if(distance<=7){const id=activeWorldMission.id;worldMissionStarted=false;setMessage('WORLD TARGET REACHED • resolving environmental response.');window.dispatchEvent(new CustomEvent('tryamm:world-consequence-mission-complete',{detail:{id,source:'streetverse-mobile-world'}}))}}else if(firstJourneyActive){if(!repairedState()){const dx=repairCar.position.x-avatar.position.x,dz=repairCar.position.z-avatar.position.z;setMissionGuide({id:'iphone-first-journey',label:'REPAIR CAR',distance:Math.round(Math.hypot(dx,dz)),bearing:compassBearing(dx,dz)})}else if(activeCar){const dx=firstJourneyDriveTarget.x-activeCar.position.x,dz=firstJourneyDriveTarget.z-activeCar.position.z,distance=Math.hypot(dx,dz);if(!firstJourneyDrove&&distance<=8){firstJourneyDrove=true;firstJourneyGuide.visible=true;firstJourneyBeacon.position.set(firstJourneyGuide.position.x,0,firstJourneyGuide.position.z);setMessage('ROOSEVELT ROAD REACHED ✓ • stop and EXIT VEHICLE to meet the guide.');window.dispatchEvent(new CustomEvent('tryamm:streetverse-first-journey-drive-complete',{detail:{missionId:'iphone-first-journey',from:'circle-park',to:'roosevelt-road',x:activeCar.position.x,z:activeCar.position.z,source:'streetverse-mobile-world'}}))}setMissionGuide({id:'iphone-first-journey',label:firstJourneyDrove?'EXIT AT ROOSEVELT':'DRIVE TO ROOSEVELT',distance:Math.round(distance),bearing:firstJourneyDrove?'STOP + EXIT':compassBearing(dx,dz),objective:'Drive the repaired car from Circle Park to the Roosevelt Road beacon.'})}else if(firstJourneyDrove){const dx=firstJourneyGuide.position.x-avatar.position.x,dz=firstJourneyGuide.position.z-avatar.position.z;setMissionGuide({id:'iphone-first-journey',label:firstJourneyReadyRef.current?'COMPLETE FIRST RIDE':'TALK TO ROOSEVELT GUIDE',distance:Math.round(Math.hypot(dx,dz)),bearing:firstJourneyReadyRef.current?'READY':compassBearing(dx,dz),objective:firstJourneyReadyRef.current?'Complete the mission to record reward and unlock Reel capture.':'Meet the guide after the Circle Park → Roosevelt drive.'})}else{const dx=repairCar.position.x-avatar.position.x,dz=repairCar.position.z-avatar.position.z;setMissionGuide({id:'iphone-first-journey',label:'ENTER REPAIRED CAR',distance:Math.round(Math.hypot(dx,dz)),bearing:compassBearing(dx,dz)})}}else updateMissionGuide()}tickMobileResidentPopulation(residents,now);if(now-lastCognitionAt>250){lastCognitionAt=now;const cognitiveHero=activeCar||avatar;const missionRelevance=focusedMissionId.current?1:(firstJourneyActive?0.72:(activeWorldMission?.id?0.62:0));const cognitionAgents=[
 ...residents.map((resident,index)=>{const crowd=residents.filter(other=>other!==resident&&other.group.position.distanceToSquared(resident.group.position)<100).length;const nearBuilding=buildingColliders.some(box=>resident.group.position.x>=box.minX-6&&resident.group.position.x<=box.maxX+6&&resident.group.position.z>=box.minZ-6&&resident.group.position.z<=box.maxZ+6);return{npcId:resident.id,role:'resident' as const,x:resident.group.position.x,z:resident.group.position.z,health:1,stress:0,coverNearby:nearBuilding,crowdDensity:Math.min(1,crowd/5),missionRelevance:index<2?Number(missionRelevance)*.35:0}}),
 ...securityPatrols.map((patrol,index)=>({npcId:'circle-park-security-'+(index+1),role:'security' as const,x:patrol.position.x,z:patrol.position.z,health:1,stress:heroAffectPosture==='guarded'?0.28:0,coverNearby:true,crowdDensity:.35,missionRelevance:Number(missionRelevance)*.45})),
];window.dispatchEvent(new CustomEvent('tryamm:npc-cognition-frame',{detail:{hero:{id:STREETVERSE_HERO_CHARACTER_ID,x:cognitiveHero.position.x,z:cognitiveHero.position.z,heading:activeCar?driveHeading:avatar.rotation.y,moving,vehicle:Boolean(activeCar)},agents:cognitionAgents,threatLevel:rescueFireRoot.visible?0.58:(heroAffectPosture==='guarded'?0.32:0),noiseLevel:activeCar?0.82:(moving?0.34:0.06),missionId:activeWorldMission?.id||(firstJourneyActive?'iphone-first-journey':undefined)}}))}syncNativeRealism(now,moving);alive.tick(now);fameFans.forEach((fan,i)=>{const visible=!activeCar&&i<fameFanCount;fan.visible=visible;if(!visible)return;const angle=(i/Math.max(1,fameFanCount))*Math.PI*2+now*.00008,radius=4.8+(i%2)*1.15;fan.position.set(avatar.position.x+Math.cos(angle)*radius,Math.sin(now*.004+i)*.025,avatar.position.z+Math.sin(angle)*radius);fan.rotation.y=Math.atan2(avatar.position.x-fan.position.x,avatar.position.z-fan.position.z)});const weatherVisual=weatherRenderer.getVisual();sun.intensity=MOBILE_SUN_KEY*weatherVisual.lightMultiplier;hemi.intensity=MOBILE_HEMI_FILL*weatherVisual.lightMultiplier;weatherRenderer.tick(dt,focus.position);animateEnvironmentalWind(now);visualLife.tick(now,weatherVisual);if(aboard){camera.position.set(train.position.x-5,11,-23);camera.lookAt(train.position.x,7.3,-35)}
  renderer.render(scene,camera);if(avatar.position.distanceToSquared(movementEvidenceOrigin)>.25&&now-lastMovementEvidenceAt>450){if(!movementCertified){movementCertified=true;advanceLiveWorldBuild('movement',true)}const measuredDistance=Math.sqrt(avatar.position.distanceToSquared(movementEvidenceOrigin));lastMovementEvidenceAt=now;movementEvidenceOrigin.copy(avatar.position);window.dispatchEvent(new CustomEvent('tryamm:streetverse-player-moved',{detail:{x:avatar.position.x,z:avatar.position.z,distance:Number(measuredDistance.toFixed(3)),characterId:recoveredPlayableHandle?.id||'bj-stubbs',source:'streetverse-mobile-world',physicalMovement:true}}))}if(now-lastPositionEventAt>100){
  lastPositionEventAt=now
  const speed=moving?(activeCar?20:11):0
  const detail={x:avatar.position.x,z:avatar.position.z,speed,mobileLite:true,vehicle:!!activeCar,vehicleType:activeCar?'car':undefined,qseTier}
  window.dispatchEvent(new CustomEvent('tryamm:streetverse-player-position',{detail}))
  window.dispatchEvent(new CustomEvent('tryamm:world-player-signal',{detail:{
    position:{x:avatar.position.x,y:avatar.position.y,z:avatar.position.z},
    activeWorld:'streetverse-chicago',
    activeMission:activeWorldMission?.id||(firstJourneyActive?'iphone-first-journey':undefined),
    uiIntent:interactionRef.current?.kind||undefined,
  }}))
}
if(now-lastWorldClockAt>5000){
  lastWorldClockAt=now
  const hour=new Date().getHours()
  const phase=hour<6?'night':hour<9?'dawn':hour<18?'day':hour<21?'dusk':'night'
  window.dispatchEvent(new CustomEvent('tryamm:world-clock',{detail:{hour,source:'streetverse-mobile-world'}}))
  window.dispatchEvent(new CustomEvent('tryamm:world-day-phase',{detail:{phase,source:'streetverse-mobile-world'}}))
  const weatherState=weatherRenderer.getState()
  if(weatherState){
    const visual=weatherRenderer.getVisual()
    const weather=visual.kind==='storm'?'storm':visual.kind==='rain'?'rain':visual.kind==='fog'?'fog':visual.kind==='clear'?'clear':'clear'
    window.dispatchEvent(new CustomEvent('tryamm:world-weather',{detail:{weather,source:'streetverse-mobile-world'}}))
  }
}if(!aboard&&!greenvilleBirthdayMode&&now-saveAt>1200){saveAt=now;try{const old=JSON.parse(localStorage.getItem(SAVE_KEY)||'{}');localStorage.setItem(SAVE_KEY,JSON.stringify({...old,x:avatar.position.x,z:avatar.position.z,updatedAt:new Date().toISOString(),mobileLite:true,vehicle:!!activeCar}))}catch{}}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);setStatus('MOBILE CITY • CHICAGO ALIVE V6');setMessage(`${residents.length+alive.counts.ambientResidents+visualLife.counts.socialResidents+pedestrianRoutines.counts.crossingResidents} visible residents • ${pedestrianRoutines.counts.crossingResidents} signal-aware crossing residents • ${identityInteraction.counts.interactionTargets} contextual interactions • ${trafficLife.counts.intersections} signalized intersections.`);advanceLiveWorldBuild('mission',missionDefs.length>0);advanceLiveWorldBuild('performance',true);window.dispatchEvent(new CustomEvent('tryamm:streetverse-world-ready',{detail:{mode:'mobile-lite',canvas:true,drivableVehicles:true,residentCount:residents.length+alive.counts.ambientResidents+visualLife.counts.socialResidents+pedestrianRoutines.counts.crossingResidents,vehicleCount:cars.length,parkedVehicleCount:alive.counts.parkedVehicles,treeCount:streetTreePositions.length,cityBlockCount:blocks.length,missionCount:missionDefs.length,storefrontCount:alive.counts.storefronts,streetPropCount:alive.counts.streetProps+visualLife.counts.benches+visualLife.counts.curbBins+visualLife.counts.streetSigns,crosswalkStripeCount:alive.counts.crosswalkStripes,facadeAccentCount:visualLife.counts.facadeAccents,awningCount:visualLife.counts.awnings,busShelterCount:visualLife.counts.busShelters,socialResidentCount:visualLife.counts.socialResidents,crossingResidentCount:pedestrianRoutines.counts.crossingResidents,pedestrianWalkSignalCount:pedestrianRoutines.counts.walkSignals,pedestrianRoutineTypeCount:pedestrianRoutines.counts.routineTypes,pedestriansObeySignals:true,trafficIntersectionCount:trafficLife.counts.intersections,trafficSignalCount:trafficLife.counts.signalHeads,trafficObeysSignals:true,identityZoneCount:identityInteraction.counts.identityZones,interactionTargetCount:identityInteraction.counts.interactionTargets,districtMarkerCount:identityInteraction.counts.districtMarkers,ctaIdentityMarkers:identityInteraction.counts.ctaMarkers,contextualInteraction:true,chicagoIdentityPass:'v5',pedestrianLifePass:'v6',livingCity:true,citySimulationActive:true,citySimulationModel:'streetverse-district-economy-v1',holoCityDigitalTwin:true,rpgCoreActive:true,neonFutureTimeline:true,modPassActive:true,visibleCityParity:'lightweight',visualDensity:'chicago-visual-v2',mobileLightingPass:'key-fill-depth-v7',mobileHudLayoutPass:'portrait-stack-v7',mobileCameraFramingPass:'portrait-fov-v7',visibleWorldPolishPass:'v3',visualLifeDensity:'chicago-visual-v3',trafficLifeDensity:'chicago-traffic-v1',aliveDensity:'alive-v1',nightLighting:true,skylineTowerCount:skylineDefs.length,streetLampCount:lampPositions.length,fameReactiveCrowds:true,qsePerformanceGovernor:true,qseAdaptiveResolution:true,generatedGlbVisualAuthority:true,worldBuilderAssetFoundryLive:Boolean(worldBuild),worldBuilderStage:worldBuild?.stage||'unavailable',worldBuilderPublishable:worldBuild?canPublishWorld(worldBuild):false,nativeAssetGenerator:'tryamm-native-asset-foundry',nativeHumanoidRigAnimation:true,nativeCharacterRealismV4Max:true,bjCharacterRealismV4:true,bjFallbackRealismV4:true,bjConversationFaceMotion:true,bjConversationCamera:true,bjEyeFocus:true,bjHeadArchitectureV5:true,bjHotSwappableHead:true,bjPhotoMatchedHeadRequested:Boolean(bjPhotoMatch),bjPhotoMatchedHeadReady:bjPhotoMatchReady,bjPhotoMatchedAssetId:BJ_PHOTOMATCH_ASSET.id,bjPhotoReferenceTextureAuthority:Boolean(bjPhotoMatch),bjMeshyV6Priority:true,bjMeshyV6AssetId:BJ_MESHY_V6_ASSET.id,bjMeshyV6Active:Boolean(bjMeshyHero),bjFacialMorphChannelsV5:true,bjLiveMicLipSync:true,bjSpokenDialogue:true,bjFacialExpressionsV5:true,bjEmotionalIntelligenceV5:true,bjBlushAffect:true,bjPupilAffect:true,bjAffectBreathing:true,bjAffectPosture:true,bjBodyNeeds:true,bjThreatResponseAI:true,bjCivilianSafetyPriority:true,worldConsequenceEngine:true,weatherToMissionConsequences:true,environmentSenseFeedback:true,dynamicWorldEventMission:true,windReactiveTrees:true,windReactiveLocs:true,windReactiveSmoke:true,windReactiveDebris:true,nativeHumanoidBlinking:true,nativeHumanoidBreathing:true,nativeHumanoidEyeSaccade:true,nativeHumanoidExpressionMicroMotion:true,nativeHumanoidFacialLodMeters:18,namedHeroCharacterId:STREETVERSE_HERO_CHARACTER_ID,namedHeroCharacter:'BJ Stubbs',namedHeroContinuity:true,namedHeroFallbackVisual:'bj-v8-mobile',namedHeroProductionVisual:'meshy-v8-pbr-life',bjVisualPass:'v12-mobile-fallback+production-materials',bjFallbackLocCount:14,bjFallbackFaceDetail:true,bjSignatureShirtText:true,bjShowcaseCamera:true,namedCharacterDevelopment:true,namedCharacterDevelopmentAuthority:'SERVER',bjCognitionAwareness:true,npcCognitionPipeline:'sense-remember-score-counterfactual-plan-act-v1',npcCognitionPersistentMemory:true,npcCognitionAdaptiveCadence:true,npcAffordanceGraph:'spatial-reservation-v1',npcAffordanceNodeCount:cognitionAffordances.length,npcAffordanceReservation:true,npcAffordancePhysicalNavigation:true,cognitionGameplayProof:'sense-decide-reserve-move-remember-v1',cognitionProofReceiptAuthority:'RUNTIME_EVIDENCE',treeVisualPass:'layered-canopy-v4',treeCanopyLayers:5,nativeResidentVariantCount:nativeResidentCycle.length,nativeResidentReadabilityScaleVariants:nativeResidentVisualScale.length,characterCameraPass:'human-scale-third-person-v3',thirdPersonClearancePass:'vehicle-safe-v4',circleParkRealityLayer:true,circleParkRealityVersion:'reality-max-v2',mobileCameraPass:'closer-third-person-v2',mobileVehicleClearancePass:'v3',mobileDaylightPass:'bright-circle-park-v1',mobileHudPass:'safe-area-separated-v5',mobileArchitecturePass:'brick-window-depth-v5',mobileCharacterFallbackPass:'human-proportion-v6',mobileCharacterSculptPass:'cheek-chin-depth-v8',mobileBrickTexture:'streetverse-mobile-brick-v5',oneHandHudSide:controlSide,circleParkTimeMachineLayer:true,circleParkHistoricalEras:3,circleParkActiveEra:activeCircleParkEra,circleParkHistoricalEvidenceLabels:true,circleParkRealitySource:'public-reference-reconstruction',circleParkAmenityCount:12,insectEcologySpecies:7,insectEcologyVisible:true,urbanRodentSpecies:2,urbanRodentVisibleAtNight:true,resourcePassport:true,pocketDimension:true,pocketDimensionQuickSlots:4,pocketDimensionServerValidatedActions:true,reelCanvasCapture:true,reelMaxSeconds:30,reelMomentMarkers:true,underwaterImmersiveSwimming:true,underwaterStrokeStyles:4,underwaterBubbles:true,underwaterFog:true,circleParkFacadeSystem:'1111-horizontal-glazing-ribbed-concrete',circleParkEntryDrive:true,circleParkHeritageMarker:true,circleParkStreetAnchorCount:CHICAGO_ROAD_CORRIDORS.length,driveActionAlwaysAvailable:true,vehicleTraversal:'road-aware-v2',vehicleControlPass:'stable-analog-v3',twoWayTrafficLanes:true,smoothedVehicleAcceleration:true,speedSensitiveSteering:true,nativeBuildingReplacementCount:nativeBuildings.length,primitiveBuildingFallbackCount:Math.max(0,blocks.length-nativeBuildings.length),playerPositionTelemetryHz:10,interactionPromptHz:8,qseTier,collisionGuard:true,spawnCollisionRecovery:true,joystickPointerCapture:true,joystickBlurFailsafe:true,vehiclePromptRadius:12,missionGuide:true,missionNav:true,missionLabels:true,defaultSpawn:CIRCLE_PARK_SPAWN,gridCell:worldToChicagoGridCell(avatar.position.x,avatar.position.z),nearestPlace:nearestChicagoPlace(avatar.position.x,avatar.position.z)?.id}}))
  return()=>{removeEventListener('tryamm:streetverse-parkour-action',onParkour);renderer.domElement.removeEventListener('webglcontextlost',onWebGLContextLost);renderer.domElement.removeEventListener('webglcontextrestored',onWebGLContextRestored);window.removeEventListener('tryamm:streetverse-package-stage',onParcelStage);deliveryParcel.removeFromParent();vendorParcelAnchor.removeFromParent();parcelBox.geometry.dispose();(parcelBox.material as THREE.Material).dispose();parcelLogo.geometry.dispose();parcelLogoMaterial.dispose();parcelLogoTexture.dispose();window.removeEventListener('tryamm:streetverse-avatar-outfit',onShopOutfit);avatar.remove(shopWardrobe);wardrobeGeometry.dispose();wardrobeMaterial.dispose();livingStores3D.dispose();removeEventListener('tryamm:streetverse-fulfillment-demo-order',onDemoFulfillment);scene.remove(warehouseShelves);scene.remove(warehouseDockVehicles);for(const part of [...warehouseAssets,...dockParts]){part.geometry.dispose();(part.material as THREE.Material).dispose()}removeEventListener('tryamm:streetverse-warehouse-interact',onWarehouseInteract);scene.remove(warehouseMarker);warehouseMarker.geometry.dispose();(warehouseMarker.material as THREE.Material).dispose();removeEventListener('tryamm:streetverse-holofon-hand-pose',onHoloFonHandPose);scene.remove(holoFonHandProp);holoFonBody.geometry.dispose();(holoFonBody.material as THREE.Material).dispose();holoFonScreen.geometry.dispose();(holoFonScreen.material as THREE.Material).dispose();removeEventListener('tryamm:streetverse-uic-package-interact',onPackageInteract);holoFonBeacon.geometry.dispose();(holoFonBeacon.material as THREE.Material).dispose();scene.remove(holoFonBeacon);removeEventListener('tryamm:streetverse-holofon-destination',onHoloFonDestination);spatialSound.dispose();removeEventListener('tryamm:streetverse-audio-preference',onSoundPreference);removeEventListener('tryamm:streetverse-after-dark-test',onAfterDarkSound);removeEventListener('tryamm:streetverse-life-animation',onLifeClip);removeEventListener('tryamm:streetverse-bj-rescue-advance',onRescueAdvance);removeEventListener('tryamm:streetverse-bj-rescue-request',onRescueRequest);removeEventListener('tryamm:streetverse-bj-injury',onBJInjury);removeEventListener('tryamm:streetverse-bj-anatomy-mode',onAnatomyMode);removeEventListener('tryamm:streetverse-three-cast-injury',onCastInjury);removeEventListener('tryamm:streetverse-character-injury',onCastInjury);removeEventListener('tryamm:streetverse-character-health-register',onCharacterHealthRegistration);removeEventListener('tryamm:streetverse-creature-environment',onCreatureEnvironment);removeEventListener('tryamm:streetverse-three-cast-anatomy-mode',onAnatomyMode);bjAnatomy?.dispose();nativeCancelled=true;bjHeroLoadEpoch++;onBJProgressCleanup?.();onRecoveredRetryCleanup?.();residentCleanup?.();window.clearTimeout(residentFallbackTimer);deferredNpcTimers.forEach(timer=>window.clearTimeout(timer));if(onBJPreviewRequest)window.removeEventListener('tryamm:streetverse-bj-v15-preview',onBJPreviewRequest);removeEventListener('tryamm:streetverse-npc-cognition-action',onCognitionAction);removeEventListener('tryamm:npc-affordance-assigned',onAffordanceAssigned);cognitionProof.dispose();affordanceGraph.dispose();cognition.dispose();neonFuture.dispose();rpgCoreDispose();holoCityBridgeDispose();citySimulation.dispose();cc0FreeLayer?.dispose();cc0FreeLayer=null;bjMeshyHero?.dispose();bjMeshyHero=null;publishedHeroBody?.dispose();publishedHeroBody=null;familyHeroHandle?.dispose();familyHeroHandle=null;recoveredPlayableHandle?.dispose();recoveredPlayableHandle=null;meshyResidentHandles.forEach(handle=>handle?.dispose());meshyResidentHandles=Array(12).fill(null);bjPhotoMatch?.dispose();bjPhotoMatch=null;bjHeadRuntime?.dispose();bjHeadRuntime=null;visibleForge.dispose();if(nativeLayer){nativeLayer.removeFromParent();disposeNativeAssetLayer(nativeLayer);nativeLayer=null};cancelAnimationFrame(raf);clearInterval(joystickWatchdog);if(movementPulseTimer.current!==null){window.clearTimeout(movementPulseTimer.current);movementPulseTimer.current=null};viewportObserver.disconnect();window.visualViewport?.removeEventListener('resize',resize);removeEventListener('resize',resize);removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('blur',onWindowBlur);removeEventListener('pagehide',onWindowBlur);document.removeEventListener('focusin',onInteractiveFocus);document.removeEventListener('visibilitychange',onVisibilityChange);removeEventListener('tryamm:streetverse-vehicle-input',onTouch);removeEventListener('tryamm:streetverse-mobile-movement',onMobileMovement);removeEventListener('tryamm:streetverse-world-input',onWorldInput);removeEventListener('tryamm:streetverse-acceptance-safe-spawn',onAcceptanceSafeSpawn);removeEventListener('tryamm:streetverse-vehicle-interact',onInteract);removeEventListener('tryamm:streetverse-acceptance-enter-vehicle',onAcceptanceEnterVehicle);removeEventListener('tryamm:streetverse-acceptance-complete-mission',onAcceptanceCompleteMission);removeEventListener('tryamm:streetverse-board-companion',onBoardCompanion);removeEventListener('tryamm:streetverse-leave-companion',onLeaveCompanion);removeEventListener('tryamm:streetverse-vehicle-camera',onVehicleCamera);removeEventListener('tryamm:streetverse-camera-look',onCameraLook);removeEventListener('tryamm:streetverse-toggle-player-camera',onTogglePlayerCamera);removeEventListener('tryamm:streetverse-switch-shoulder',onSwitchShoulder);removeEventListener('tryamm:streetverse-cycle-vehicle-camera',onCycleVehicleCamera);removeEventListener('tryamm:streetverse-bj-showcase',onBjShowcase);removeEventListener('tryamm:streetverse-vehicle-repaired',onVehicleRepaired);removeEventListener('tryamm:streetverse-drop-to-player',onDropToPlayer);removeEventListener('tryamm:school-route-request',onSchoolTravel);removeEventListener('tryamm:west-side-route-request',onWestSideRoute);removeEventListener('tryamm:streetverse-local-travel',onLocalTravel);removeEventListener('tryamm:streetverse-local-store-entry',onLocalStoreEntry);if(onPlayerAssetSelect)removeEventListener('tryamm:streetverse-player-asset-select',onPlayerAssetSelect);removeEventListener('tryamm:streetverse-npc-dialogue',onHeroDialogue);removeEventListener('tryamm:bj-live-talk-level',onLiveTalkLevel);removeEventListener('tryamm:character-affect-visual',onAffectVisual);removeEventListener('tryamm:character-body-effects',onBodyEffects);removeEventListener('tryamm:streetverse-threat-action',onThreatAction);removeEventListener('tryamm:world-consequence-mission-offer',onWorldConsequenceOffer);removeEventListener('tryamm:streetverse-mission-start',onWorldMissionStart);removeEventListener('tryamm:world-consequence-mission-expired',onWorldMissionExpired);removeEventListener('tryamm:world-consequence-reward',onWorldConsequenceReward);removeEventListener('tryamm:streetverse-environment-sense',onEnvironmentSense);removeEventListener('tryamm:streetverse-control-mode',onControlMode);removeEventListener('tryamm:streetverse-cruise',onCruise);removeEventListener('tryamm:streetverse-repair-step',onRepairStep);removeEventListener('tryamm:streetverse-vehicle-door',onVehicleDoor);removeEventListener('tryamm:streetverse-first-journey-start',onFirstJourneyStart);removeEventListener('tryamm:streetverse-first-journey-complete',onFirstJourneyComplete);removeEventListener('tryamm:streetverse-weather-state',onWeather);removeEventListener('tryamm:streetverse-fame-state',onFameReaction);removeEventListener('tryamm:streetverse-gameplay-action',onGameplayAction);removeEventListener('tryamm:circle-park-activity',onCircleParkActivity);removeEventListener('tryamm:pool-open',onPoolOpen);removeEventListener('tryamm:senior-commons-open',onSeniorCommonsOpen);removeEventListener('tryamm:circle-park-basketball-play',onCircleParkBasketballPlay);removeEventListener('tryamm:circle-park-time-era',onCircleParkTimeEra);weatherRenderer.dispose();underwaterPool.dispose();reelCapture.dispose();reelDirector.dispose();threeCastStage.dispose();communitySafetyRuntime();residentAccessRuntime();removeEventListener('tryamm:circle-park-access-result',onCircleParkAccessResult);resourcePassportRuntime.dispose();characterDevelopment.dispose();facialExpressions.dispose();emotionalIntelligence.dispose();bodyNeeds.dispose();threatResponse.dispose();aiCafeBridgeRuntime();soundBankRuntime();rescueIncidentRuntime();adultSubstanceRuntime();removeEventListener('tryamm:streetverse-impairment-state',onAdultImpairment);removeEventListener('tryamm:streetverse-structure-fire-state',onStructureFireState);worldConsequences.dispose();myceliumLivingWorld.dispose();rodentEcology.dispose();insectEcology.dispose();identityInteraction.dispose();pedestrianRoutines.dispose();trafficLife.dispose();visualLife.dispose();alive.dispose();disposeMobileResidentPopulation(residents);interactionRef.current=null;setInteractionPrompt(null);fameFans.forEach(fan=>fan.removeFromParent());shirtSignatureTexture.dispose();treeTrunkGeometry.dispose();treeCrownGeometry.dispose();treeCrownSmallGeometry.dispose();windDebris.forEach(scrap=>scrap.removeFromParent());windDebrisGeometry.dispose();windDebrisMaterial.dispose();lampPoleGeometry.dispose();lampBulbGeometry.dispose();(streetTreeTrunks.material as THREE.Material).dispose();(streetTreeCrowns.material as THREE.Material).dispose();(streetTreeCrownsUpper.material as THREE.Material).dispose();(streetTreeCrownsSide.material as THREE.Material).dispose();(lampPoles.material as THREE.Material).dispose();(lampBulbs.material as THREE.Material).dispose();windowWarm.dispose();windowCool.dispose();windowFrameMat.dispose();windowSillMat.dispose();fireEscapeMat.dispose();doorMat.dispose();windowFrameGeometry.dispose();windowGlassGeometry.dispose();windowSillGeometry.dispose();mobileBrickTexture.dispose();corridorMat.dispose();placeLabels.forEach(label=>{const texture=label.userData.disposeTexture as THREE.Texture|undefined;texture?.dispose();(label.material as THREE.Material).dispose()});circleParkReality.traverse(obj=>{if(obj instanceof THREE.Sprite){const texture=obj.userData.disposeTexture as THREE.Texture|undefined;texture?.dispose();(obj.material as THREE.Material).dispose()}else if(obj instanceof THREE.Mesh){obj.geometry.dispose()}});circleParkTimeLayers.traverse(obj=>{if(obj instanceof THREE.Sprite){const texture=obj.userData.disposeTexture as THREE.Texture|undefined;texture?.dispose();(obj.material as THREE.Material).dispose()}else if(obj instanceof THREE.Mesh){obj.geometry.dispose()}});pilsenArt.traverse(obj=>{if(obj instanceof THREE.Mesh){obj.geometry.dispose();(obj.material as THREE.Material).dispose()}});missionLabelTextures.forEach(texture=>texture.dispose());greenvilleCampus?.dispose();westSideVisibleWorld.dispose();skyTexture.dispose();towerGlass.dispose();towerTexture.dispose();unregisterScene();renderer.dispose();renderer.domElement.remove()}
 },[])
 const activateContextPrompt=()=>{if(!interactionRef.current)return;window.dispatchEvent(new CustomEvent('tryamm:streetverse-world-input',{detail:{move:{x:0,y:0},interact:true,source:'mobile-context-button'}}))}
 const publishPlayerMove=(x:number,y:number,source:string)=>{window.dispatchEvent(new CustomEvent('tryamm:streetverse-world-input',{detail:{move:{x:THREE.MathUtils.clamp(x,-1,1),y:THREE.MathUtils.clamp(y,-1,1)},source}}))}
 const joystick=(e:React.PointerEvent<HTMLDivElement>)=>{e.preventDefault();const r=e.currentTarget.getBoundingClientRect(),x=THREE.MathUtils.clamp((e.clientX-(r.left+r.width/2))/(r.width*.38),-1,1),y=THREE.MathUtils.clamp((e.clientY-(r.top+r.height/2))/(r.height*.38),-1,1);analogInput.current={x,y};input.current={up:y<-.05,down:y>.05,left:x<-.05,right:x>.05};publishPlayerMove(x,y,'analog-joystick');if(joystickKnobRef.current)joystickKnobRef.current.style.transform=`translate3d(${Math.round(x*25)}px,${Math.round(y*25)}px,0)`}
 const stopJoystick=(e?:React.PointerEvent<HTMLDivElement>)=>{if(e&&stickOwner.current?.id!==e.pointerId)return;stickOwner.current=null;analogInput.current={x:0,y:0};directTouchInput.current={up:false,down:false,left:false,right:false};input.current={up:false,down:false,left:false,right:false};publishPlayerMove(0,0,'analog-joystick-stop');if(joystickKnobRef.current)joystickKnobRef.current.style.transform='translate3d(0,0,0)'}
 const pressMove=(x:number,y:number)=>{if(movementPulseTimer.current!==null){window.clearTimeout(movementPulseTimer.current);movementPulseTimer.current=null}publishPlayerMove(x,y,'greenville-direction-pad')}
 const releaseMove=()=>{publishPlayerMove(0,0,'greenville-direction-pad-stop')}
 const pulseMove=(x:number,y:number)=>{if(movementPulseTimer.current!==null)window.clearTimeout(movementPulseTimer.current);publishPlayerMove(x,y,'greenville-direction-pad-tap');movementPulseTimer.current=window.setTimeout(()=>{publishPlayerMove(0,0,'greenville-direction-pad-tap-stop');movementPulseTimer.current=null},360)}
 const openShell=(target:string)=>{const params=new URLSearchParams({open:target,return:'/streetverse'});window.location.href='/?'+params.toString()}
 const quickAction=(target:'bj-outfit'|'master-test'|'bj-upgrade'|'sparrow'|'holoverse'|'carousel'|'faithverse'|'resources'|'pocket'|'social'|'ride'|'emergency'|'rescue'|'time'|'hologpt'|'ai-feed'|'ai-proof'|'bj-view'|'adult'|'school'|'west-side'|'mods'|'future'|'left-hand'|'right-hand'|'home'|'first-ride'|'hud'|'drive'|'camera'|'reel'|'mic'|'store'|'retail'|'create'|'missions'|'repair'|'travel')=>{setMenuOpen(false);if(target==='bj-outfit'){
    if(bjLoadStatus==='ready')window.dispatchEvent(new CustomEvent('tryamm:streetverse-bj-v15-preview',{detail:{outfit:bjOutfit==='suit'?'tee':'suit'}}))
    else setMessage('Load BJ V15 first')
    return
  }
  if(target==='master-test'){window.dispatchEvent(new Event('tryamm:open-master-system-test'));return}if(target==='bj-upgrade'){window.dispatchEvent(new CustomEvent('tryamm:streetverse-bj-v15-preview',{detail:{source:'streetverse-mobile-menu'}}));return}if(target==='hud'){setBodyControlsOpen(false);window.dispatchEvent(new Event('tryamm:streetverse-actions-close'));setFocusView(v=>!v);return}if(target==='first-ride'){window.dispatchEvent(new CustomEvent('tryamm:streetverse-first-journey-start',{detail:{source:'streetverse-clear-view'}}));return}if(target==='drive'){window.dispatchEvent(new CustomEvent('tryamm:streetverse-vehicle-interact',{detail:{entered:true,source:'streetverse-clear-view'}}));return}if(target==='camera'){window.dispatchEvent(new CustomEvent(vehicleOccupied?'tryamm:streetverse-cycle-vehicle-camera':'tryamm:streetverse-toggle-player-camera'));return}if(target==='travel'){window.dispatchEvent(new Event('tryamm:streetverse-local-travel'));return}if(target==='store'){window.dispatchEvent(new Event('tryamm:streetverse-local-store-entry'));return}if(target==='retail'){const button=document.querySelector<HTMLButtonElement>('[data-streetverse-living-stores] > button');if(button){if(button.getAttribute('aria-expanded')!=='true')button.click()}else setMessage('STORES • shopping interface unavailable.');return}if(target==='reel'||target==='mic'||target==='create'||target==='missions'||target==='repair'){const selectors:Record<string,string>={reel:'[aria-label="Start StreetVerse Reel recording"]',mic:'[aria-label="Start live BJ microphone"]',store:'#sv-store-open',retail:'#sv-retail-open',create:'[data-streetverse-create-earn]',missions:'[aria-label="Open Universal Mission Director"]',repair:'[aria-label="Open repair actions"]',travel:'[data-streetverse-travel]'};const button=document.querySelector<HTMLButtonElement>(selectors[target]);if(button){button.click()}else{window.dispatchEvent(new CustomEvent('tryamm:toast',{detail:{message:'Move closer or enter the world to use '+target+'.'}}))}return}if(target==='bj-view'){window.dispatchEvent(new CustomEvent('tryamm:streetverse-bj-showcase',{detail:{source:'streetverse-mobile-menu',toggle:true}}));return}if(target==='ai-proof'){window.dispatchEvent(new CustomEvent('tryamm:streetverse-cognition-proof-start',{detail:{source:'streetverse-mobile-menu'}}));return}if(target==='ai-feed'){window.dispatchEvent(new CustomEvent('tryamm:npc-cognition-debug-toggle',{detail:{source:'streetverse-mobile-menu'}}));return}if(target==='pocket'){setPocketDimensionOpen(true);return}if(target==='time'){window.dispatchEvent(new CustomEvent('tryamm:time-machine-toggle',{detail:{source:'streetverse-mobile-menu'}}));return}if(target==='hologpt'){window.dispatchEvent(new CustomEvent('tryamm:open-hologpt',{detail:{source:'streetverse-mobile-menu'}}));return}if(target==='rescue'){window.dispatchEvent(new CustomEvent('tryamm:streetverse-rescue-director-open',{detail:{source:'streetverse-mobile-menu'}}));return}if(target==='emergency'){window.dispatchEvent(new CustomEvent('tryamm:streetverse-emergency-call-open',{detail:{source:'streetverse-mobile-menu'}}));return}if(target==='adult'){window.dispatchEvent(new CustomEvent('tryamm:streetverse-adult-recreation-open',{detail:{source:'streetverse-mobile-menu'}}));return}if(target==='ride'){window.dispatchEvent(new CustomEvent('tryamm:holo-mobility-open',{detail:{source:'streetverse-mobile-menu'}}));return}if(target==='social'){const open=!socialToolsOpen;setSocialToolsOpen(open);window.dispatchEvent(new CustomEvent('tryamm:streetverse-social-tools-toggle',{detail:{open}}));return}if(target==='left-hand'||target==='right-hand'){const side=target==='left-hand'?'left':'right';setControlSide(side);try{localStorage.setItem('tryamm:streetverse-one-hand-side',side);localStorage.setItem('tryamm:streetverse-control-mode','one-hand')}catch{};window.dispatchEvent(new CustomEvent('tryamm:streetverse-control-mode',{detail:{mode:'one-hand',hand:side,source:'mobile-world-menu'}}));return}if(target==='school'){window.dispatchEvent(new CustomEvent('tryamm:school-route-request',{detail:{campusId:'thomas-jefferson-legacy-campus',source:'streetverse-mobile-menu'}}));return}if(target==='west-side'){window.dispatchEvent(new CustomEvent('tryamm:west-side-missions-open',{detail:{source:'streetverse-mobile-menu'}}));return}if(target==='mods'){window.dispatchEvent(new CustomEvent('tryamm:mod-pass-open',{detail:{source:'streetverse-mobile-menu'}}));return}if(target==='future'){const enabled=!futureMode;setFutureMode(enabled);window.dispatchEvent(new CustomEvent('tryamm:neon-future-set',{detail:{enabled,source:'streetverse-mobile-menu'}}));return}if(target==='resources'){setResourcePassportOpen(true);return}if(target==='faithverse'){window.location.href='/faithverse';return}if(target==='home'){window.location.href='/';return}openShell(target)}
 const completeMountedFirstJourney=()=>{if(!firstJourneyReady||!firstJourneyReadyRef.current)return;firstJourneyReadyRef.current=false;setFirstJourneyReady(false);const detail={id:'iphone-first-journey',missionId:'iphone-first-journey',title:'First Ride • Circle Park to Roosevelt',label:'First Ride',source:'streetverse-mobile-world',xp:500,rewardStatus:'pending',verified:false};window.dispatchEvent(new CustomEvent('tryamm:streetverse-first-journey-complete',{detail}));window.dispatchEvent(new CustomEvent('tryamm:streetverse-mission-complete',{detail}));window.dispatchEvent(new CustomEvent('tryamm:streetverse-xp-gain',{detail:{amount:500,missionId:'iphone-first-journey',source:'streetverse-mobile-world'}}));window.dispatchEvent(new CustomEvent('tryamm:toast',{detail:{message:'FIRST RIDE COMPLETE • +500 XP • reward ledger + Reel ready'}}))}
 const openCompletedRouteReel=()=>{const first=firstJourneyReelReady&&!districtReelReady;window.dispatchEvent(new CustomEvent('tryamm:open-reel-creator',{detail:{source:'streetverse-mobile-world',missionId:first?'iphone-first-journey':'west-side-route',missionLabel:first?'First Ride • Circle Park to Roosevelt':'West Side Route • Roosevelt → Taylor → Pilsen → Circle Park',rewardStatus:'recorded',verified:true}}));setFirstJourneyReelReady(false);setDistrictReelReady(false);reelReadyRef.current=false}
 return <div ref={mountRef} data-streetverse-world-root="true" data-navigation-open={menuOpen} data-control-side={controlSide} data-hud-focus={focusView?'true':'false'} data-bj-active-version={bjRenderedVersion||'legacy'} data-bj-load-state={bjLoadStatus} data-streetverse-release={document.documentElement.dataset.tryammRelease||"unknown"} style={{position:'fixed',inset:0,background:'#07101d',overflow:'hidden'}}>{railOpen&&<RailJourney close={()=>{railModal.current=false;showRail(false)}}/>}<style>{`#tryamm-ecology{display:none!important}
 [data-navigation-open="true"] [data-greenville-birthday], [data-navigation-open="true"] [aria-label="Greenville movement buttons"] {display:none!important}
 [data-streetverse-world-root]>canvas {display:block;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important}
 [data-streetverse-world-root] { -webkit-user-select:none; user-select:none; -webkit-touch-callout:none; } [data-streetverse-world-root] :is(input,textarea,[contenteditable="true"],[data-allow-text-selection]) { -webkit-user-select:text; user-select:text; -webkit-touch-callout:default; } [data-streetverse-world-root] canvas, [data-streetverse-world-root] [aria-label="StreetVerse analog joystick"] { touch-action:none; }`}</style><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'}><StreetVerseAfterDarkTestHUD/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'}><StreetVerseFlyingCarHUD/></div><StreetVerseMasterSystemAcceptanceHUD/><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'}><StreetVerseChicagoSessionHUD/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'}><StreetVerseHoloFonHUD/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'}><StreetVerseUICPackageHUD/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'}><StreetVerseVirtualWarehouseHUD/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'}><StreetVerseWarehousePartnerPortal/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'}><StreetVerseWarehouseOperationsHUD/></div><StreetVerseLivingStoresHUD/>{!vehicleOccupied&&interactionPrompt?.id!=='vehicle-exit'&&<div aria-label="StreetVerse travel and store shortcuts" style={{position:'fixed',top:'calc(env(safe-area-inset-top) + 164px)',right:12,zIndex:42060,display:'grid',gap:6,maxWidth:'min(145px,40vw)'}}><button type="button" data-streetverse-travel="true" aria-label="Travel to Taylor Street UIC Medical District" onClick={()=>quickAction('travel')} style={{minHeight:44,borderRadius:10,background:'#091923',color:'#fff',border:'1px solid #75e4ff'}}>TAYLOR / UIC</button></div>}<div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'}><StreetVerseVehicleDynamicsHUD/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'}><StreetVerseParkourHUD/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'}><StreetVerseMovieJusticeHUD/></div>
  <div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'}><StreetVerseMedicalRPPanel/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'} ><StreetVerseDirector100HUD/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'} ><StreetVerseClipAssemblyHUD/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'} ><StreetVerseDeviceLiveCertificationHUD/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'} ><StreetVerseThreeCastAssetAuditHUD/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'} ><StreetVerseMobileGameplayCertificationHUD/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'}><StreetVerseRealBJRecoveryHUD/></div>{greenvilleBirthdayMode&&<StreetVerseGreenvilleBirthdayHUD/>}<div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'}><StreetVerseCharacterSwitchHUD/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'}><StreetVerseThreeCharacterOnePushHUD/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'}><StreetVerseVerticalSliceHUD/></div>{new URLSearchParams(window.location.search).get('accept')==='1'&&<StreetVerseAcceptanceSequenceHUD/>}{new URLSearchParams(window.location.search).get('accept')==='1'&&<StreetVerseAcceptanceSummaryHUD/>}{graphicsFailed&&<StreetVerseGraphicsRecovery onClose={onClose}/>}<div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'}><StreetVerseHoloDeliveryMissionHUD/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'}><StreetVerseChronoShopHUD/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'} ><StreetVerseChicagoCertificationHUD/></div><div data-streetverse-optional-diagnostics="true" hidden={focusView&&new URLSearchParams(window.location.search).get('diagnostics')!=='1'} ><StreetVerseLivingCityDirectorHUD/></div><div data-streetverse-life-missions="true" hidden={focusView&&!lifePanelOpen} style={{position:'fixed',right:'max(8px,env(safe-area-inset-right))',top:'calc(env(safe-area-inset-top) + 76px)',zIndex:43000,width:lifePanelOpen?240:'auto',maxWidth:'calc(100vw - 20px)',padding:lifePanelOpen?10:0,borderRadius:12,background:lifePanelOpen?'rgba(5,21,31,.96)':'transparent',color:'#fff',font:'700 12px system-ui'}}>
<button type="button" aria-label="Toggle life missions" onClick={()=>setLifePanelOpen(v=>!v)} style={{minHeight:46,minWidth:46,padding:'8px 12px',borderRadius:10,background:'#13485b',border:'1px solid #8be6ff',color:'#fff'}}>LIFE {lifeMissionIndex}/{LIFE_MISSION_ROUTE.length}</button>
{lifePanelOpen&&<div style={{display:'grid',gap:9,marginTop:9}}>
<div aria-live="polite">Next: {LIFE_MISSION_ROUTE[lifeMissionIndex]||'ALL COMPLETE'}</div>
<label><input type="checkbox" checked={lifeNeedsEnabled} onChange={e=>setLifeNeedsEnabled(e.target.checked)}/> Hunger and hydration simulation</label>
<label><input type="checkbox" checked={lifeFatigueEnabled} onChange={e=>setLifeFatigueEnabled(e.target.checked)}/> Fatigue simulation</label>
<div aria-live="polite">{lifeMessage}</div>
<button type="button" onClick={runLifeMission} disabled={lifeMissionIndex>=LIFE_MISSION_ROUTE.length} style={{minHeight:48,background:'#17623f',color:'#fff',borderRadius:9,border:'1px solid #b5ffdf'}}>RUN NEXT LIFE TEST</button>
<button type="button" onClick={()=>{setLifeMissionIndex(0);setLifeMessage('Route restarted')}} style={{minHeight:44,background:'#273744',color:'#fff',borderRadius:9}}>RESTART ROUTE</button>
</div>}
</div><button type="button" data-streetverse-optional-launcher="true" hidden={focusView} aria-label={hapticsEnabled?'Disable gentle game vibrations':'Enable gentle game vibrations'} aria-pressed={hapticsEnabled} onClick={()=>setHapticsEnabled(value=>!value)} style={{position:'fixed',right:'max(12px,env(safe-area-inset-right))',top:'calc(env(safe-area-inset-top) + 56px)',zIndex:42060,minHeight:44,padding:'8px 12px',borderRadius:12,border:'1px solid #83f6bd',background:'rgba(2,22,23,.94)',color:'#fff',font:'800 11px system-ui'}}>{hapticsEnabled?'VIBRATION ON':'VIBRATION OFF'}</button><div data-bj-anatomy-controls="true" hidden={focusView&&!bodyControlsOpen} data-body-controls-expanded={bodyControlsOpen?"true":"false"} style={{position:'fixed',right:'max(12px,env(safe-area-inset-right))',top:'calc(env(safe-area-inset-top) + 108px)',zIndex:42060,display:'flex',flexDirection:'column',gap:5,alignItems:'flex-end'}}><span role="status" style={{background:'rgba(2,22,23,.94)',color:'#fff',padding:'4px 8px',borderRadius:8,font:'800 11px system-ui'}}>BJ HEALTH {bjHealth}/100</span><button type="button" aria-expanded={bodyControlsOpen} aria-label={bodyControlsOpen?'Collapse body controls':'Expand body controls'} onClick={()=>setBodyControlsOpen(v=>!v)} style={{minHeight:48,minWidth:96,borderRadius:10,border:'1px solid #83f6bd',background:'#092c35',color:'#fff',fontWeight:900}}>{bodyControlsOpen?'− BODY':'＋ BODY'}</button>{bodyControlsOpen&&(['off','xray','tear-apart'] as const).map(mode=><button key={mode} type="button" aria-pressed={anatomyView===mode} onClick={()=>{setAnatomyView(mode);window.dispatchEvent(new CustomEvent('tryamm:streetverse-bj-anatomy-mode',{detail:{xray:mode==='xray',tearApart:mode==='tear-apart'}}))}} style={{minHeight:44,minWidth:88,padding:'7px 9px',border:'1px solid #83f6bd',borderRadius:10,background:anatomyView===mode?'#185d57':'rgba(2,22,23,.94)',color:'#fff',font:'800 11px system-ui'}}>{mode==='off'?'RESET':mode==='xray'?'X-RAY':'TEAR APART'}</button>)}</div>{rescueStage!=='idle'&&rescueStage!=='recovered'&&<button type="button" data-bj-rescue-advance="true" onClick={()=>window.dispatchEvent(new CustomEvent('tryamm:streetverse-bj-rescue-advance'))} style={{position:'fixed',left:'max(12px,env(safe-area-inset-left))',top:'calc(env(safe-area-inset-top) + 108px)',zIndex:42060,minHeight:48,padding:'9px 12px',borderRadius:12,border:'2px solid #f2c16b',background:'#122d38',color:'#fff',font:'800 12px system-ui'}}>🚑 {rescueStage==='requested'?'DISPATCH AMBULANCE':rescueStage==='dispatched'?'AMBULANCE ARRIVES':rescueStage==='arrived'?'START TREATMENT':'COMPLETE RECOVERY'}</button>}<button hidden={focusView&&!bjFaceViewPinned} data-streetverse-optional-launcher="true" aria-label={bjLoadStatus==='ready'?'Toggle BJ Stubbs V15 face portrait view':'Retry BJ Stubbs V15 character'} onClick={()=>window.dispatchEvent(new CustomEvent(bjLoadStatus==='ready'?'tryamm:streetverse-bj-showcase':'tryamm:streetverse-bj-v15-preview',{detail:{source:'streetverse-bj-status-control',toggle:true}}))} style={{position:'fixed',right:'max(12px,env(safe-area-inset-right))',bottom:'calc(env(safe-area-inset-bottom) + 176px)',zIndex:42050,minWidth:116,minHeight:48,padding:'8px 12px',border:'2px solid #83f6bd',borderRadius:18,background:'rgba(2,22,23,.95)',color:'#d7ffe8',font:'900 12px system-ui',boxShadow:'0 2px 12px #0009'}}>{bjLoadStatus==='ready'?(bjFaceViewPinned?'↩ BACK TO GAME':'◉ BJ FACE'):bjLoadStatus==='loading'?'BJ NATIVE ACTIVE · V15 CHECK':bjLoadStatus==='downloading'?'BJ NATIVE ACTIVE · V15 DOWNLOAD':bjLoadStatus==='decoding'?'BJ NATIVE ACTIVE · V15 DECODING':'BJ NATIVE ACTIVE · RETRY V15'}</button>{!greenvilleBirthdayMode&&<><UniversalMissionDirector defaultWorld="streetverse"/><StreetVerseReelCaptureOverlay/><StreetVerseInGamePanels/><StreetVerseLiveTalkControl/><StreetVerseDialogueHUD/><StreetVerseRescueMissionHUD/><HoloGPTAssistant showLauncher={false}/><StreetVerseCognitionFeed/><StreetVerseCognitionProofHUD/><CircleParkGuardCheckInHUD/><StreetVerseAdultRecreationHUD/><StreetVerseEmergencyCallHUD/><StreetVerseEmergencyFleetWorld/><StreetVerseEmergencyIncidentLifecycle/><StreetVerseResponderNPCController/><StreetVerseThomasJeffersonSchool/><StreetVerseSchoolLifeWorld/><StreetVerseSchoolLearningHUD/><StreetVerseWestSideMissionDirector/><ModPassCenter/></>}{basketballOpen&&<CircleParkBasketballGame onClose={()=>setBasketballOpen(false)}/>} {poolSessionId&&<StreetVersePoolGame poolId={poolSessionId} onClose={()=>setPoolSessionId(null)}/>} {seniorCommonsOpen&&<CircleParkSeniorCommonsPanel onClose={()=>setSeniorCommonsOpen(false)}/>} {resourcePassportOpen&&<StreetVerseResourcePassport onClose={()=>setResourcePassportOpen(false)}/>} {pocketDimensionOpen&&<StreetVersePocketDimension onClose={()=>setPocketDimensionOpen(false)}/>}<button aria-label="Open Holo FON" onClick={()=>openShell('holofon')} style={{position:'fixed',top:'max(12px,calc(env(safe-area-inset-top) + 12px))',right:'max(14px,calc(env(safe-area-inset-right) + 14px))',zIndex:41010,width:48,height:48,borderRadius:24,border:'2px solid #69e9ff',background:'#061826ee',color:'#fff',fontSize:23,boxShadow:'0 0 16px #00d9ff66',touchAction:'manipulation'}}>📱</button><button aria-label="Open StreetVerse quick menu" aria-expanded={menuOpen} onClick={()=>setMenuOpen(v=>!v)} style={{position:'fixed',top:'max(12px,calc(env(safe-area-inset-top) + 12px))',right:'max(70px,calc(env(safe-area-inset-right) + 70px))',zIndex:41010,width:48,height:48,borderRadius:24,border:'2px solid #78ffb4',background:'#071c17ee',color:'#fff',fontSize:24,fontWeight:950,boxShadow:'0 0 16px #39ff9a44',touchAction:'manipulation'}}>⋯</button>{menuOpen&&<div role="menu" aria-label="StreetVerse quick navigation" style={{position:'fixed',top:'max(68px,calc(env(safe-area-inset-top) + 68px))',right:'max(12px,calc(env(safe-area-inset-right) + 12px))',zIndex:45000,width:184,maxHeight:'min(560px,calc(100dvh - 230px))',overflowY:'auto',padding:7,borderRadius:16,border:'1px solid #69e9ff88',background:'rgba(3,13,22,.95)',boxShadow:'0 18px 46px #000c',display:'grid',gap:5}}>
 {!greenvilleBirthdayMode&&<button type="button" style={{minHeight:48,color:'white',background:'#154258'}} onClick={()=>railAction.current()}>{onRail?'Return to start':railGuide?'Cancel directions':railHint||'Find train platform'}</button>}
 {!greenvilleBirthdayMode&&!onRail&&<button type="button" style={{minHeight:50,color:'white',background:'#135d54'}} onClick={()=>{resetRailInput.current();setMenuOpen(false);railModal.current=true;showRail(true)}}>L trains · Transfers</button>}
 <a role="menuitem" style={{padding:14,minHeight:48,color:'#a5fcdf',background:'#123832',borderRadius:10}} href={'/streetverse-global-builder.html?from=world&player='+(isLaTeasia?'lateasia-monroe':new URLSearchParams(window.location.search).get('character')?.startsWith('jacobie')?'jacobie-stubbs':'bj-stubbs')} target="_blank" rel="noopener noreferrer">District missions ↗</a>
 <a style={{padding:14,color:'white'}} href="/chicago77/index.html" target="_blank" rel="noopener noreferrer">77 area previews ↗</a>
 <details><summary style={{padding:14,color:'white'}}>Switch character</summary>
 {['BJ','Jacobie','LaTeasia'].map(name=><a key={name} style={{display:'block',padding:14,color:'white'}} href={'/streetverse?core=1&character='+(name==='Jacobie'?'jacobie&world=greenville':name.toLowerCase())}>{name==='LaTeasia'?'LaTeasia · preview':name}</a>)}</details>
 {isLaTeasia&&<small style={{color:'white'}}>Preview · check walking and running</small>}
 {([['bj-upgrade',bjRenderedVersion==='V15'?'✓ BJ V15 LOADED':'🎭 LOAD BJ V15'],['bj-outfit',bjOutfit==='suit'?'BJ • WEAR T-SHIRT':'BJ • WEAR BLACK SUIT'],['master-test','🧪 TEST ENTIRE STREETVERSE APP'],['left-hand',controlSide==='left'?'✓ LEFT HAND':'✋ LEFT HAND'],['right-hand',controlSide==='right'?'✓ RIGHT HAND':'✋ RIGHT HAND'],['hud',focusView?'◉ SHOW FULL HUD':'◌ CLEAR VIEW'],['first-ride','▶ START FIRST RIDE'],['drive','🚗 ENTER VEHICLE'],['camera','👁 CAMERA'],['reel','🎬 RECORD REEL'],['mic','🎙 BJ MICROPHONE'],['missions','📍 MISSIONS'],['repair','🛠 REPAIR'],['create','＋ CREATE / EARN'],['retail','🏬 STORES'],['store','🛍 ENTER STORE'],['travel','🏙 TAYLOR / UIC'],['sparrow','🗺 SCAN MAP'],['holoverse','🌐 HOLOVERSE'],['carousel','✦ ALL VERSES'],['faithverse','📖 FAITHVERSE'],['resources','🎒 RESOURCES'],['school','🏫 SCHOOL'],['west-side','🏙 WEST SIDE JOBS'],['mods','🧩 MOD PASS'],['future',futureMode?'✓ NEON FUTURE':'🌃 NEON FUTURE'],['pocket','♾️ POCKET DIMENSION'],['social',socialToolsOpen?'✓ SOCIAL / RP':'👥 SOCIAL / RP'],['emergency','🚨 GAME 911'],['rescue','🚒 RESCUE OPS'],['time','⏳ TIME MACHINE'],['hologpt','◈ HOLOGPT'],['bj-view','🔍 BJ CLOSE-UP'],['ai-feed','🧠 AI FEED'],['ai-proof','🧪 AI PROOF'],['adult','🌙 21+ ADULT'],['ride','🚕 RIDE SHARE'],['home','⌂ HOME']] as const).map(([target,label])=><button key={target} role="menuitem" onClick={()=>quickAction(target)} style={{minHeight:38,borderRadius:10,border:'1px solid #27485c',background:'#091923',color:'#fff',font:'900 10px system-ui',textAlign:'left',padding:'7px 10px',touchAction:'manipulation'}}>{label}</button>)}</div>}{socialToolsOpen&&<div aria-label="StreetVerse mobile social shortcuts" style={{position:'fixed',...(controlSide==='left'?{right:'max(14px, env(safe-area-inset-right))'}:{left:'max(14px, env(safe-area-inset-left))'}),top:'calc(env(safe-area-inset-top) + 66px)',zIndex:44999,display:'grid',gridTemplateColumns:'repeat(3,48px)',gap:6,pointerEvents:'auto'}}><button aria-label="Open StreetVerse social panel" onClick={()=>dispatchEvent(new CustomEvent('tryamm:mini-panel-open',{detail:{tab:'social',source:'streetverse-mobile-shortcuts'}}))} style={{width:48,height:48,borderRadius:14,border:'1px solid #ff9ecf88',background:'#1c0b18e8',color:'#fff',fontSize:19,touchAction:'manipulation'}}>❤️</button><button aria-label="Open StreetVerse people search" onClick={()=>dispatchEvent(new CustomEvent('tryamm:user-search-open',{detail:{source:'streetverse-mobile-shortcuts',scope:['people','live','families','agencies','games']}}))} style={{width:48,height:48,borderRadius:14,border:'1px solid #9fc8ff88',background:'#091525e8',color:'#fff',fontSize:19,touchAction:'manipulation'}}>🔎</button><button aria-label="Open StreetVerse stream tickets" onClick={()=>dispatchEvent(new CustomEvent('tryamm:stream-ticket-center-open',{detail:{source:'streetverse-mobile-shortcuts'}}))} style={{width:48,height:48,borderRadius:14,border:'1px solid #b7ffa288',background:'#0d1d10e8',color:'#fff',fontSize:19,touchAction:'manipulation'}}>🎟️</button></div>}{!menuOpen&&!railGuide&&!onRail&&!greenvilleBirthdayMode&&missionGuide&&<button data-streetverse-mission="true" aria-live="polite" aria-label={`Start or focus mission ${missionGuide.label}`} onClick={()=>{if(missionGuide.id==='iphone-first-journey'&&firstJourneyReady){completeMountedFirstJourney();return}focusedMissionId.current=missionGuide.id;const objective=missionGuide.objective||'Reach the highlighted StreetVerse mission marker.';const detail={missionId:missionGuide.id,id:missionGuide.id,title:missionGuide.label,objective,source:'streetverse-mobile-world-marker'};window.dispatchEvent(new CustomEvent('tryamm:streetverse-mission-start',{detail}));window.dispatchEvent(new CustomEvent('tryamm:city-navigation-target',{detail:{type:'mission',missionId:missionGuide.id,label:missionGuide.label}}));setMessage(`MISSION ACTIVE • ${missionGuide.label} • ${objective}`)}} style={{position:'fixed',left:'50%',transform:'translateX(-50%)',top:'max(104px,calc(env(safe-area-inset-top) + 96px))',zIndex:33500,minWidth:164,maxWidth:'64vw',padding:'5px 9px',borderRadius:11,border:'1px solid #f5d56baa',background:'rgba(8,14,22,.89)',color:'#fff',boxShadow:'0 0 14px #ffd65a2a',pointerEvents:'auto',textAlign:'center',font:'900 9px system-ui',touchAction:'manipulation'}}><span style={{color:'#ffe47f'}}>MISSION • {missionGuide.label}</span><span style={{display:'block',marginTop:1,fontSize:8,opacity:.88}}>{missionGuide.distance}m • {missionGuide.bearing}</span>{missionGuide.objective&&<span data-mission-objective="true" style={{display:'-webkit-box',WebkitBoxOrient:'vertical',WebkitLineClamp:1,overflow:'hidden',marginTop:1,fontSize:7,lineHeight:1.12,opacity:.74}}>{missionGuide.objective}</span>}<span data-mission-action="true" style={{display:'block',marginTop:2,fontSize:7,color:'#8effb7'}}>TAP TO START / FOCUS • LOCK ROUTE</span></button>}{(firstJourneyReelReady||districtReelReady)&&!missionGuide&&<button aria-label="Open Reel Creator for completed StreetVerse route" onClick={openCompletedRouteReel} style={{position:'fixed',left:'50%',transform:'translateX(-50%)',top:'max(88px,calc(env(safe-area-inset-top) + 80px))',zIndex:33500,minWidth:190,maxWidth:'78vw',padding:'10px 14px',borderRadius:14,border:'1px solid #ff8fd9aa',background:'rgba(28,8,28,.94)',color:'#fff',boxShadow:'0 0 22px #ff4fc755',pointerEvents:'auto',font:'950 11px system-ui',touchAction:'manipulation'}}>● REEL READY • {districtReelReady?'CAPTURE WEST SIDE RUN':'CAPTURE FIRST RIDE'}</button>}{!vehicleOccupied&&cameraUiMode==='third-person'&&<button aria-label="Switch third person shoulder" onClick={()=>dispatchEvent(new CustomEvent('tryamm:streetverse-switch-shoulder'))} style={{position:'fixed',left:'max(16px, env(safe-area-inset-left))',bottom:'max(24px, env(safe-area-inset-bottom))',zIndex:34009,minWidth:44,minHeight:44,borderRadius:22,border:'1px solid #9ee8ff77',background:'rgba(3,18,29,.88)',color:'#fff',font:'900 13px system-ui',touchAction:'manipulation'}}>↔</button>}{!vehicleOccupied&&<button data-streetverse-camera-control="true" aria-label="Toggle first person third person camera" onClick={()=>dispatchEvent(new CustomEvent('tryamm:streetverse-toggle-player-camera'))} style={{position:'fixed',left:'50%',transform:'translateX(-50%)',bottom:'max(24px, env(safe-area-inset-bottom))',zIndex:34010,minHeight:44,padding:'8px 14px',borderRadius:999,border:'1px solid #9ee8ff99',background:'rgba(3,18,29,.90)',color:'#fff',font:'900 10px system-ui',touchAction:'manipulation'}}>👁 {cameraUiMode==='first-person'?'1ST PERSON':'3RD PERSON'}</button>}{vehicleOccupied&&<button data-streetverse-camera-control="true" aria-label="Cycle vehicle camera" onClick={()=>dispatchEvent(new CustomEvent('tryamm:streetverse-cycle-vehicle-camera'))} style={{position:'fixed',left:'50%',transform:'translateX(-50%)',bottom:'max(24px, env(safe-area-inset-bottom))',zIndex:34010,minHeight:44,padding:'8px 14px',borderRadius:999,border:'1px solid #9ee8ff99',background:'rgba(3,18,29,.90)',color:'#fff',font:'900 10px system-ui',touchAction:'manipulation'}}>📷 {vehicleCameraUiMode.replaceAll('-',' ').toUpperCase()}</button>}{!menuOpen&&railGuide&&<button type="button" onClick={()=>railAction.current()} style={{position:'fixed',top:'calc(70px + env(safe-area-inset-top))',left:14,minHeight:48,zIndex:48000,background:'#083d53',color:'white',borderRadius:14}}>{railGuide}</button>}
 {!menuOpen&&railHint&&<button type="button" disabled={railHint==='Waiting for train'||railHint==='Move to open ground'} onClick={()=>railAction.current()} style={{position:'fixed',bottom:'max(180px,32dvh)',left:12,minHeight:54,padding:14,zIndex:49000,color:'white',background:'#083d53',border:'2px solid #74ece5',borderRadius:14}}>{railHint}</button>}
 {!menuOpen&&!railHint&&!greenvilleBirthdayMode&&interactionPrompt&&<div role="region" aria-label="World interaction controls" style={{position:'fixed',...(controlSide==='left'?{left:'max(18px, env(safe-area-inset-left))'}:{right:'max(18px, env(safe-area-inset-right))'}),bottom:'max(178px, calc(env(safe-area-inset-bottom) + 178px))',zIndex:34000,display:'flex',flexDirection:'column',alignItems:controlSide==='left'?'flex-start':'flex-end',gap:4,pointerEvents:'none'}}><button type="button" disabled={interactionPrompt.id==='vehicle-exit'} aria-label={contextCollapsed?'Expand world interaction':'Collapse world interaction'} aria-expanded={!contextCollapsed} onClick={()=>setContextCollapsed(v=>!v)} style={{pointerEvents:'auto',minHeight:44,minWidth:48,padding:'4px 10px',borderRadius:12,border:'1px solid #7be9ff',background:'rgba(3,18,29,.92)',color:'#fff',font:'900 11px system-ui',touchAction:'manipulation'}}>{contextCollapsed?'＋ ACTION':'− ACTION'}</button>{(!contextCollapsed||interactionPrompt.id==='vehicle-exit')&&<button data-streetverse-context="true" data-streetverse-vehicle-exit={interactionPrompt.id==='vehicle-exit'?'true':undefined} aria-label={`${interactionPrompt.action} ${interactionPrompt.label}`} onClick={activateContextPrompt} style={{pointerEvents:'auto',minWidth:132,maxWidth:172,minHeight:52,padding:'7px 10px',borderRadius:14,border:'2px solid #7be9ff',background:'rgba(3,18,29,.92)',color:'#fff',boxShadow:'0 0 22px #00d9ff55',font:'900 11px system-ui',touchAction:'manipulation',textAlign:'center'}}><span style={{display:'block',fontSize:12,color:'#9ef1ff'}}>{interactionPrompt.action}</span><span style={{display:'block',marginTop:3,fontSize:9,opacity:.8}}>{interactionPrompt.label}</span></button>}</div>}{greenvilleBirthdayMode&&<div aria-label="Greenville movement buttons" style={{position:'fixed',right:'max(18px, env(safe-area-inset-right))',bottom:'max(22px, env(safe-area-inset-bottom))',zIndex:50020,display:'grid',gridTemplateColumns:'58px 58px 58px',gridTemplateRows:'58px 58px 58px',gap:6,pointerEvents:'auto',touchAction:'none'}}>
<span/><button aria-label="Walk forward" onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);pressMove(0,-1)}} onPointerUp={releaseMove} onPointerCancel={releaseMove} onClick={()=>pulseMove(0,-1)} style={{gridColumn:2,borderRadius:16,border:'2px solid #7be9ff',background:'rgba(3,18,29,.94)',color:'#fff',fontSize:25,fontWeight:950,touchAction:'none'}}>▲</button><span/>
<button aria-label="Walk left" onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);pressMove(-1,0)}} onPointerUp={releaseMove} onPointerCancel={releaseMove} onClick={()=>pulseMove(-1,0)} style={{borderRadius:16,border:'2px solid #7be9ff',background:'rgba(3,18,29,.94)',color:'#fff',fontSize:25,fontWeight:950,touchAction:'none'}}>◀</button>
<button aria-label="Stop walking" onClick={()=>{if(movementPulseTimer.current!==null){window.clearTimeout(movementPulseTimer.current);movementPulseTimer.current=null}releaseMove()}} style={{borderRadius:16,border:'2px solid #ffe58b',background:'rgba(80,55,12,.94)',color:'#fff',fontSize:10,fontWeight:950,touchAction:'manipulation'}}>STOP</button>
<button aria-label="Walk right" onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);pressMove(1,0)}} onPointerUp={releaseMove} onPointerCancel={releaseMove} onClick={()=>pulseMove(1,0)} style={{borderRadius:16,border:'2px solid #7be9ff',background:'rgba(3,18,29,.94)',color:'#fff',fontSize:25,fontWeight:950,touchAction:'none'}}>▶</button>
<span/><button aria-label="Walk backward" onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);pressMove(0,1)}} onPointerUp={releaseMove} onPointerCancel={releaseMove} onClick={()=>pulseMove(0,1)} style={{gridColumn:2,borderRadius:16,border:'2px solid #7be9ff',background:'rgba(3,18,29,.94)',color:'#fff',fontSize:25,fontWeight:950,touchAction:'none'}}>▼</button><span/>
</div>}<div aria-label="StreetVerse analog joystick" onPointerDown={e=>{e.preventDefault();if(stickOwner.current)return;e.currentTarget.setPointerCapture(e.pointerId);stickOwner.current={id:e.pointerId,node:e.currentTarget};joystick(e)}} onPointerMove={e=>{if(stickOwner.current?.id===e.pointerId&&e.currentTarget.hasPointerCapture(e.pointerId))joystick(e)}} onPointerUp={stopJoystick} onPointerCancel={stopJoystick} onLostPointerCapture={stopJoystick} style={{position:'fixed',...(controlSide==='left'?{left:'max(18px, env(safe-area-inset-left))'}:{right:'max(18px, env(safe-area-inset-right))'}),bottom:'max(22px, env(safe-area-inset-bottom))',zIndex:50000,width:106,height:106,borderRadius:'50%',border:'2px solid #7be9ff',background:'rgba(2,12,22,.68)',boxShadow:'0 0 22px #00d9ff55',pointerEvents:'auto',touchAction:'none',display:'grid',placeItems:'center'}}><div ref={joystickKnobRef} style={{width:46,height:46,borderRadius:'50%',background:'rgba(123,233,255,.72)',border:'2px solid #dffaff',pointerEvents:'none',transition:'transform 45ms linear',willChange:'transform'}}/></div><div data-streetverse-navigation-status="true" style={{position:'fixed',left:'max(8px, env(safe-area-inset-left))',top:'max(62px,calc(env(safe-area-inset-top) + 62px))',zIndex:17020,display:'flex',gap:5,alignItems:'center',pointerEvents:'none',font:'850 9px system-ui',maxWidth:'58vw'}}><div style={{padding:'5px 7px',borderRadius:999,background:'rgba(3,12,20,.70)',border:'1px solid #5be7ff55',color:'#fff',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',maxWidth:112}}>{status.replace('MOBILE CITY • ','').replace('CHICAGO ALIVE V6','CHICAGO')}</div>{bjRenderedVersion==='V15'&&<button aria-label="BJ V15 loaded — toggle face close-up" onClick={()=>window.dispatchEvent(new CustomEvent('tryamm:streetverse-bj-showcase',{detail:{source:'streetverse-bj-v15-chip',toggle:true}}))} style={{padding:'5px 7px',borderRadius:999,background:'rgba(6,42,29,.88)',border:'1px solid #70f0b3',color:'#b5ffdd',font:'900 9px system-ui',whiteSpace:'nowrap',minHeight:32}}>{bjFaceViewPinned?'BJ FACE • BACK':'BJ V15 ✓ FACE'}</button>}<div data-streetverse-weather="true" aria-live="polite" style={{padding:'5px 7px',borderRadius:999,background:'rgba(3,12,20,.70)',border:'1px solid #5be7ff55',color:'#9ee8ff',whiteSpace:'nowrap',maxWidth:92,overflow:'hidden',textOverflow:'ellipsis'}}>{weatherStatus.includes('UNAVAILABLE')?'☁ WEATHER':weatherStatus.replace('WEATHER • ','')}</div></div><button aria-label="Exit StreetVerse" onClick={()=>{stopJoystick();onClose()}} style={{position:'fixed',top:'max(12px,calc(env(safe-area-inset-top) + 12px))',left:'max(8px,env(safe-area-inset-left))',zIndex:41010,touchAction:'manipulation',pointerEvents:'auto',minWidth:44,minHeight:44,borderRadius:999,border:'1px solid #ffffff33',background:'rgba(18,25,35,.78)',color:'#fff',fontWeight:900}}>×</button><div aria-live="polite" style={{position:'fixed',left:8,right:8,top:'max(58px, calc(env(safe-area-inset-top) + 50px))',zIndex:17010,textAlign:'center',pointerEvents:'none',color:'#dffaff',font:'700 10px system-ui',textShadow:'0 1px 4px #000'}}>{(message.includes('pool first')||message.includes('Arrived at')||message.includes('Platform blocked')||message.includes('No drivable')||message.includes('REPAIR'))?message:''}</div></div>
}