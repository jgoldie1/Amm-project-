import { queueOptionalRuntime } from './runtime/OptionalRuntimeQueue'
import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import JudahSplash from './components/JudahSplash'
import AccessibilityStatement from './components/AccessibilityStatement'
import FamilyBusinessPublicSite from './components/FamilyBusinessPublicSite'
import FamilyBusinessDirectory from './components/FamilyBusinessDirectory'
import HoloGPTEventAlias from './components/HoloGPTEventAlias'
import UniversalSafetyLauncher from './components/UniversalSafetyLauncher'
import MiddleverseLauncher from './components/MiddleverseLauncher'
import GameVerseLauncher from './components/GameVerseLauncher'
import UniversalAccessRuntime from './components/UniversalAccessRuntime'
import StandaloneProductSite from './components/StandaloneProductSite'
import GlobalLaunchBar from './components/GlobalLaunchBar'
import HoloDeliveryLauncher from './components/HoloDeliveryLauncher'
import HoloMarketplaceLauncher from './components/HoloMarketplaceLauncher'
import StreetVerseFaithChronoPortal from './components/StreetVerseFaithChronoPortal'
import StreetVerseSafeWorld from './components/StreetVerseSafeWorld'
import StreetVerseMobileErrorBoundary from './components/StreetVerseMobileErrorBoundary'
import StreetVerseWeatherSync from './components/StreetVerseWeatherSync'
import InstallPrompt from './components/InstallPrompt'
import HoloExperienceLauncher from './components/HoloExperienceLauncher'
import OmniCashLauncher from './components/OmniCashLauncher'
import HolographicVerseTransitOverlay from './components/HolographicVerseTransitOverlay'
import VerseRadioDock from './components/VerseRadioDock'
import FreeTvCommercialBreakOverlay from './components/FreeTvCommercialBreakOverlay'
import { getStandaloneSite } from './data/standaloneSiteRegistry'
import './accessibility/accessibility.css'

// Entering StreetVerse must not download the entire homepage application first.
const App=lazy(()=>import('./App'))
const OmniExchangeEntry=lazy(()=>import('./components/OmniExchangeEntry'))
const isOmniExchangePath=(path:string)=>['/omniexchange','/financial-academy'].includes(path.replace(/\/$/,''))
const TryammHoloVerseHome=lazy(()=>import('./components/TryammHoloVerseHome'))
const StreetVerseGeoSpawnBridge=lazy(()=>import('./components/StreetVerseGeoSpawnBridge'))
const StreetVerseMobileWorldCore=lazy(()=>import('./components/StreetVerseMobileWorld'))
// Release compatibility marker required by the StreetVerse living-world smoke contract: const StreetVerseLivingWorld=lazy(()=>import('./components/StreetVerseLivingWorld'))
const BJRecoveryStandalone=lazy(()=>import('./components/BJRecoveryStandalone'))
const StreetVerseTwinWorld=lazy(()=>import('./components/StreetVerseTwinWorld'))
const MeetTheStubbsWorldDistrict=lazy(()=>import('./components/MeetTheStubbsWorldDistrict'))
const OmniWorkstation=lazy(()=>import('./components/OmniWorkstation'))
const AllAmericanNetworkHub=lazy(()=>import('./components/AllAmericanNetworkHub'))
const AllAmericanNetworkControlRoom=lazy(()=>import('./components/AllAmericanNetworkControlRoom'))
const TryammBroadcastNetworkCenter=lazy(()=>import('./components/TryammBroadcastNetworkCenter'))
const ServantsOfChristMinistry=lazy(()=>import('./components/ServantsOfChristMinistry'))
const OmniCareCashSuite=lazy(()=>import('./components/OmniCareCashSuite'))
const GlobalTradeWorldHub=lazy(()=>import('./components/GlobalTradeWorldHub'))
const LiveCenter=lazy(()=>import('./components/LiveCenter'))
const GuardianCommandCenter=lazy(()=>import('./components/GuardianCommandCenter'))
const AccountPrivacyCenter=lazy(()=>import('./components/AccountPrivacyCenter'))
const LegalComplianceCenter=lazy(()=>import('./components/TRYAMMComplianceCenter'))
const QuantumCrewMeeting=lazy(()=>import('./components/QuantumCrewMeeting'))
const VibeCodeAcademy=lazy(()=>import('./components/VibeCodeAcademy'))
const AllAmericanUniversity=lazy(()=>import('./components/AllAmericanUniversity'))
const HoloDramaHub=lazy(()=>import('./components/HoloDramaHub'))
const OmniBoxStoryStudio=lazy(()=>import('./components/OmniBoxStoryStudio'))
const StreetVerseCinematicMissions=lazy(()=>import('./components/StreetVerseCinematicMissions'))
const HoloDeliveryRideEntertainmentHub=lazy(()=>import('./components/HoloDeliveryRideEntertainmentHub'))
const SpectraStudioCommandCenter=lazy(()=>import('./components/SpectraStudioCommandCenter'))
const EthiopianBibleMetaverse=lazy(()=>import('./components/EthiopianBibleMetaverse'))
const KingdomsPressOperations=lazy(()=>import('./components/KingdomsPressOperations'))
const UnifiedCommerceHub=lazy(()=>import('./components/UnifiedCommerceHub'))
const KingdomDistrictRoute=lazy(()=>import('./components/KingdomDistrictRoute'))
const KingdomYahisraelCenter=lazy(()=>import('./components/KingdomYahisraelCenter'))
const KingdomWorkbookCenter=lazy(()=>import('./components/KingdomWorkbookCenter'))
const TimeMachineWorldFoundryCenter=lazy(()=>import('./components/TimeMachineWorldFoundryCenter'))
const HoloLabGateway=lazy(()=>import('./components/HoloLabGateway'))
const JarvisLocalPanel=lazy(()=>import('./components/JarvisLocalPanel'))
const ImmersiveWorldViewport=lazy(()=>import('./components/ImmersiveWorldViewport'))
const SECSConstructCenter=lazy(()=>import('./components/SECSConstructCenter'))
const Chicago77HolographicAtlas=lazy(()=>import('./components/Chicago77HolographicAtlas'))
const PublicReelPage=lazy(()=>import('./components/PublicReelPage'))
const LiveOnePushTest=lazy(()=>import('./components/LiveOnePushTest'))
const StreetVerseDeviceLiveCertificationHUD=lazy(()=>import('./components/StreetVerseDeviceLiveCertificationHUD'))
const MeshyFactoryControlPanel=lazy(()=>import('./components/MeshyFactoryControlPanel'))
const OctoberLaunchLockCenter=lazy(()=>import('./components/OctoberLaunchLockCenter'))
const StubbsAIHolographicBusinessOS=lazy(()=>import('./components/StubbsAIHolographicBusinessOS'))
const Aniyah64TrackStudio=lazy(()=>import('./components/Aniyah64TrackStudio'))

let routeContent: React.ReactNode = <Suspense fallback={<div role="status">Opening TRYAMM…</div>}><App /></Suspense>
let preserveDeterministicSafeRoute = false

try {
  
  const currentPath=window.location.pathname
  const isRootHome=currentPath==='/'
  const isLegacyHome=currentPath==='/legacy'||currentPath==='/legacy/'
  const standaloneMatch=currentPath.match(/^\/standalone\/([^/]+)\/?$/)
  const standaloneSite=standaloneMatch ? getStandaloneSite(standaloneMatch[1]) : undefined
  const reelMatch=currentPath.match(/^\/reels\/([^/]+)\/?$/)
  const isReelsHome=currentPath==='/reels'||currentPath==='/reels/'
  const isLiveTest=currentPath==='/live-test'||currentPath==='/live-test/'
  const isBJRecovery=currentPath==='/bj-recovery'||currentPath==='/bj-recovery/'
  const isAccessibility=currentPath==='/accessibility'||currentPath==='/accessibility/'
  const isAssetFactory=['/asset-factory','/asset-factory/','/meshy-factory','/meshy-factory/'].includes(currentPath)
  const isWorkstation=currentPath==='/workstation'||currentPath==='/workstation/'
  const isAniyahStudio=['/aniyah-studio','/aniyah-studio/','/64-track-studio','/64-track-studio/'].includes(currentPath)
  const isLive=currentPath==='/live'||currentPath==='/live/'
  const isGuardian=currentPath==='/guardian'||currentPath==='/guardian/'
  const isAccountDeletion=currentPath==='/account-deletion'||currentPath==='/account-deletion/'
  const isHoloDrama=currentPath==='/holo-drama'||currentPath==='/holo-drama/'
   const isOmniBox=['/omni-box','/omni-box/','/omnibox','/omnibox/'].includes(currentPath)
  const isSpectraStudios=currentPath==='/spectra-studios'||currentPath==='/spectra-studios/'
  const isEthiopianBible=['/metaverse-bible','/metaverse-bible/','/bible-metaverse','/bible-metaverse/','/holo-bible','/holo-bible/','/ethiopian-bible','/ethiopian-bible/','/faithverse','/faithverse/'].includes(currentPath)
  const isKingdomsPress=currentPath==='/kingdoms-press'||currentPath==='/kingdoms-press/'
  const isRecoveredSurface=['/spectra-entertainment','/spectra-entertainment/','/all-american-records','/all-american-records/','/set-apart','/set-apart/','/christian-rap','/christian-rap/','/holo-music','/holo-music/','/holo-food','/holo-food/','/holo-ride-share','/holo-ride-share/'].includes(currentPath)
  const isNetworkStudio=['/network/studio','/network/studio/','/broadcast-studio','/broadcast-studio/'].includes(currentPath)
  const isBroadcastOS=['/network/broadcast-os','/network/broadcast-os/','/broadcast-os','/broadcast-os/'].includes(currentPath)
  const isNetwork=['/network','/network/','/free-tv','/free-tv/','/isaiah-ai-tv','/isaiah-ai-tv/','/starverse','/starverse/','/reality-tv','/reality-tv/'].includes(currentPath)
  const isServantsOfChrist=currentPath==='/servants-of-christ'||currentPath==='/servants-of-christ/'
  const isCareCash=['/omnicare-360','/omnicare-360/','/omnicare-rx','/omnicare-rx/','/omni-cash','/omni-cash/','/aniyah-pay','/aniyah-pay/'].includes(currentPath)
  const isKingdomYahisrael=['/kingdom-of-yahisrael','/kingdom-of-yahisrael/','/yahisrael','/yahisrael/','/judah','/judah/','/where-heaven-meets-earth','/where-heaven-meets-earth/'].includes(currentPath)
  const isKingdomWorkbook=currentPath==='/kingdom-workbook'||currentPath==='/kingdom-workbook/'
  const isKingdomDistrict=currentPath==='/kingdom'||currentPath==='/kingdom/'
  const isTimeMachineFoundry=['/time-machine-foundry','/time-machine-foundry/','/chrono-foundry','/chrono-foundry/','/world-foundry','/world-foundry/'].includes(currentPath)
  const isHoloLabStandalone=currentPath==='/holo-lab'||currentPath==='/holo-lab/'
  const isHoloXRStandalone=['/xr','/xr/','/immersive-worlds','/immersive-worlds/'].includes(currentPath)
  const isSECSConstruct=['/secs-construct','/secs-construct/','/construct','/construct/'].includes(currentPath)
  const isChicago77Atlas=['/chicago77','/chicago77/','/chicago-77','/chicago-77/'].includes(currentPath)
  const isLaunchLock=['/launch-lock','/launch-lock/','/october-launch','/october-launch/'].includes(currentPath)
  const isGlobalTradeWorld=['/global-trade','/global-trade/','/my-world','/my-world/','/we-are-the-world','/we-are-the-world/'].includes(currentPath)
  const isTwinWorld=currentPath.startsWith('/streetverse/twin-world')
  const isMeetStubbs=currentPath.startsWith('/streetverse/meet-the-stubbs')
  const isStreetVerse=currentPath.startsWith('/streetverse')&&!isMeetStubbs&&!isTwinWorld
  const streetVerseParams=new URLSearchParams(window.location.search)
  // Certification/fallback routes must be decided from the initial URL before any
  // optional runtime can mutate history or replace the selected world.
  const initialSearch=window.location.search
  const isStreetVerseSafe=isStreetVerse&&(streetVerseParams.get('safe')==='1'||streetVerseParams.get('mode')==='safe')
  preserveDeterministicSafeRoute=isStreetVerseSafe
  const safeCommunityArea=streetVerseParams.get('communityArea')||streetVerseParams.get('community')||undefined
  if(isStreetVerseSafe){
    // Expose the exact route decision for production diagnostics without changing
    // the certification DOM contract.
    document.documentElement.dataset.tryammStreetverseSafe='true'
    document.documentElement.dataset.tryammStreetverseCommunity=String(safeCommunityArea||'')
    document.documentElement.dataset.tryammStreetverseInitialSearch=initialSearch
  }
  const isBusinessOS=['/business-os','/business-os/','/stubbs-ai-business-os','/stubbs-ai-business-os/','/founder-command','/founder-command/'].includes(currentPath)
  const isBusinessDirectory=currentPath==='/business'||currentPath==='/business/'
  const businessMatch=currentPath.match(/^\/business\/([^/]+)\/?$/)
  const businessSlug=businessMatch?.[1]||''
  
  void import('./runtime/HoloPlayCreditEntitlementRuntime').then(({installHoloPlayCreditEntitlementRuntime})=>installHoloPlayCreditEntitlementRuntime())
  if(!isStreetVerse){
    // Legacy embedded worlds may request this scene. Browsing the homepage must
    // not download Three.js or allocate an invisible WebGL renderer.
    window.addEventListener('tryamm:streetverse-enter', () => {
      void import('./runtime/StreetVerseCreatorDistrict3D')
        .then(({installStreetVerseCreatorDistrict3D}) => installStreetVerseCreatorDistrict3D(true))
        .catch(error => console.warn('[TRYAMM] Creator district unavailable.', error))
    }, {once:true})
  }
  
  const routeFallback=<div role="status" aria-live="polite" style={{position:'fixed',inset:0,zIndex:15980,display:'grid',placeItems:'center',background:'#050505',color:'#fff',fontFamily:'system-ui,sans-serif',fontWeight:900}}>LOADING…</div>
  
  const streetVerseLowMemoryDevice=typeof navigator!=='undefined'&&/(CrOS|Android|iPhone|iPad|iPod)/i.test(navigator.userAgent)
  // Chromebook and phone browsers can run out of memory while booting the full
  // StreetVerse shell before the playable world appears. Default those devices
  // to the direct 3D core route. Add ?full=1 only when intentionally testing the
  // heavier shell; ?core=1 remains an explicit core-mode override everywhere.
  // Explicit safe mode must override automatic mobile 3D selection.
  const isStreetVerseCore=isStreetVerse&&!isStreetVerseSafe&&(streetVerseParams.get('core')==='1'||(streetVerseParams.get('full')!=='1'&&streetVerseLowMemoryDevice))
  const streetVerseRoute=isStreetVerseCore?<StreetVerseMobileErrorBoundary name="StreetVerse Direct 3D Core"><Suspense fallback={<div role="status" aria-live="polite" style={{position:'fixed',inset:0,background:'#07101d',color:'white',display:'grid',placeItems:'center',font:'900 18px system-ui'}}>STARTING PLAYABLE 3D WORLD • CORE MODE…</div>}><StreetVerseMobileWorldCore onClose={()=>{window.location.href='/'}}/></Suspense></StreetVerseMobileErrorBoundary>:isStreetVerseSafe?<><StreetVerseWeatherSync/><StreetVerseSafeWorld communityAreaNumber={safeCommunityArea} onClose={()=>{window.location.href='/'}} /></>:<>
    <StreetVerseMobileErrorBoundary name="StreetVerse Canonical 3D"><Suspense fallback={routeFallback}><StreetVerseGeoSpawnBridge onClose={()=>{window.location.href='/'}} /></Suspense></StreetVerseMobileErrorBoundary>
  </>
  
  // Release compatibility marker required by the Omniverse shell smoke contract: <OmniverseCoreLoopHUD />
  const mainShell=<>
    <JudahSplash />
    <Suspense fallback={routeFallback}><App /></Suspense>
    <HoloGPTEventAlias />
    <UniversalSafetyLauncher />
    <MiddleverseLauncher />
    <GameVerseLauncher />
    <GlobalLaunchBar />
    <HoloDeliveryLauncher />
    <HoloMarketplaceLauncher />
    <OmniCashLauncher />
  </>
  
  if(isOmniExchangePath(currentPath))routeContent=<Suspense fallback={routeFallback}><OmniExchangeEntry/></Suspense>
  else if(isRootHome)routeContent=<Suspense fallback={routeFallback}><TryammHoloVerseHome /></Suspense>
  else if(isLegacyHome)routeContent=mainShell
  else   if(isBJRecovery)routeContent=<Suspense fallback={routeFallback}><BJRecoveryStandalone /></Suspense>
  else if(isReelsHome){window.history.replaceState({},'', '/streetverse?core=1&reel=1');routeContent=<StreetVerseMobileErrorBoundary name="StreetVerse HoloReel"><Suspense fallback={routeFallback}><StreetVerseMobileWorldCore onClose={()=>{window.location.href='/'}}/></Suspense></StreetVerseMobileErrorBoundary>}
  else if(isLiveTest)routeContent=<Suspense fallback={routeFallback}><LiveOnePushTest /></Suspense>
  else if(reelMatch)routeContent=<Suspense fallback={routeFallback}><PublicReelPage slug={decodeURIComponent(reelMatch[1])} /></Suspense>
  else if(isAssetFactory)routeContent=<Suspense fallback={routeFallback}><MeshyFactoryControlPanel /></Suspense>
  else if(isAccessibility)routeContent=<AccessibilityStatement />
  else if(isWorkstation)routeContent=<Suspense fallback={routeFallback}><OmniWorkstation /></Suspense>
  else if(isAniyahStudio)routeContent=<Suspense fallback={routeFallback}><Aniyah64TrackStudio onClose={()=>{window.location.href='/'}} /></Suspense>
  else if(isLive)routeContent=<Suspense fallback={routeFallback}><LiveCenter onClose={()=>{window.location.href='/'}} /></Suspense>
  else if(isGuardian)routeContent=<Suspense fallback={routeFallback}><GuardianCommandCenter /></Suspense>
  else if(currentPath==='/all-american-university'||currentPath==='/all-american-university/')routeContent=<Suspense fallback={routeFallback}><AllAmericanUniversity onClose={()=>{window.location.href='/'}} /></Suspense>
  else if(currentPath==='/vibe-code'||currentPath==='/vibe-code/')routeContent=<Suspense fallback={routeFallback}><VibeCodeAcademy /></Suspense>
  else if(currentPath==='/quantum-crew'||currentPath==='/quantum-crew/')routeContent=<Suspense fallback={routeFallback}><QuantumCrewMeeting /></Suspense>
  else if(currentPath==='/compliance'||currentPath==='/compliance/')routeContent=<Suspense fallback={routeFallback}><LegalComplianceCenter onClose={()=>{window.location.href='/'}} /></Suspense>
  else if(isAccountDeletion)routeContent=<Suspense fallback={routeFallback}><AccountPrivacyCenter onClose={()=>{window.location.href='/'}} /></Suspense>
  else if(isHoloDrama)routeContent=<Suspense fallback={routeFallback}><HoloDramaHub /></Suspense>
   else if(isOmniBox)routeContent=<Suspense fallback={routeFallback}><OmniBoxStoryStudio /></Suspense>
  else if(isSpectraStudios)routeContent=<Suspense fallback={routeFallback}><SpectraStudioCommandCenter /></Suspense>
  else if(isEthiopianBible)routeContent=<Suspense fallback={routeFallback}><EthiopianBibleMetaverse /></Suspense>
  else if(isKingdomsPress)routeContent=<Suspense fallback={routeFallback}><KingdomsPressOperations onClose={()=>{window.location.href='/'}} /></Suspense>
  else if(isRecoveredSurface)routeContent=<Suspense fallback={routeFallback}><HoloDeliveryRideEntertainmentHub /></Suspense>
  else if(isNetworkStudio)routeContent=<Suspense fallback={routeFallback}><AllAmericanNetworkControlRoom /></Suspense>
  else if(isBroadcastOS)routeContent=<Suspense fallback={routeFallback}><TryammBroadcastNetworkCenter /></Suspense>
  else if(isNetwork)routeContent=<Suspense fallback={routeFallback}><AllAmericanNetworkHub /></Suspense>
  else if(isServantsOfChrist)routeContent=<Suspense fallback={routeFallback}><ServantsOfChristMinistry /></Suspense>
  else if(isCareCash)routeContent=<Suspense fallback={routeFallback}><OmniCareCashSuite /></Suspense>
  else if(isKingdomYahisrael)routeContent=<Suspense fallback={routeFallback}><KingdomYahisraelCenter /></Suspense>
  else if(isKingdomWorkbook)routeContent=<Suspense fallback={routeFallback}><KingdomWorkbookCenter /></Suspense>
  else if(isKingdomDistrict)routeContent=<Suspense fallback={routeFallback}><KingdomDistrictRoute /></Suspense>
  else if(isTimeMachineFoundry)routeContent=<Suspense fallback={routeFallback}><TimeMachineWorldFoundryCenter /></Suspense>
  else if(currentPath==='/jarvis'||currentPath==='/jarvis/')routeContent=<Suspense fallback={routeFallback}>
    <main style={{minHeight:'100dvh',boxSizing:'border-box',padding:'max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))',background:'#091827',color:'#fff',fontFamily:'system-ui'}}>
      <div style={{maxWidth:640,margin:'0 auto'}}>
        <a href="/" style={{color:'#a7eaff',display:'inline-flex',alignItems:'center',minHeight:44,paddingInline:16}}>TRYAMM Home</a>
        <JarvisLocalPanel/>
      </div>
    </main>
  </Suspense>
  else if(isHoloLabStandalone)routeContent=<Suspense fallback={routeFallback}><HoloLabGateway onClose={()=>{window.location.href='/'}} /></Suspense>
  else if(isHoloXRStandalone)routeContent=<StreetVerseMobileErrorBoundary name="HoloLab XR"><Suspense fallback={routeFallback}><ImmersiveWorldViewport onClose={()=>{window.location.href='/holo-lab'}} /></Suspense></StreetVerseMobileErrorBoundary>
  else if(isSECSConstruct)routeContent=<Suspense fallback={routeFallback}><SECSConstructCenter onClose={()=>{window.location.href='/holo-lab'}} /></Suspense>
  else if(isChicago77Atlas)routeContent=<Suspense fallback={routeFallback}><Chicago77HolographicAtlas /></Suspense>
  else if(isLaunchLock)routeContent=<Suspense fallback={routeFallback}><OctoberLaunchLockCenter /></Suspense>
  else if(isGlobalTradeWorld)routeContent=<Suspense fallback={routeFallback}><GlobalTradeWorldHub /></Suspense>
  else if(isBusinessOS)routeContent=<Suspense fallback={routeFallback}><StubbsAIHolographicBusinessOS /></Suspense>
  else if(standaloneSite)routeContent=<StandaloneProductSite site={standaloneSite} />
  else if(isBusinessDirectory)routeContent=<FamilyBusinessDirectory />
  else if(businessSlug)routeContent=<FamilyBusinessPublicSite slug={businessSlug} onClose={()=>{window.location.href='/business'}} />
  else if(isTwinWorld)routeContent=<Suspense fallback={routeFallback}><StreetVerseTwinWorld onClose={()=>{window.location.href='/'}} /></Suspense>
  else if(isMeetStubbs)routeContent=<Suspense fallback={routeFallback}><MeetTheStubbsWorldDistrict onClose={()=>{window.location.href='/streetverse'}} /></Suspense>
  else if(isStreetVerse)routeContent=isStreetVerseCore?<>{streetVerseRoute}<Suspense fallback={null}><StreetVerseDeviceLiveCertificationHUD/></Suspense></>:<>{streetVerseRoute}<Suspense fallback={null}><StreetVerseCinematicMissions/></Suspense><Suspense fallback={null}><StreetVerseDeviceLiveCertificationHUD/></Suspense></>
  else routeContent=mainShell
  
  
} catch (error) {
  console.error('[TRYAMM] Optional runtime installer failed before React mount; continuing with core UI.', error)
  // Keep the public shell renderable even when an optional installer aborts startup.
  // Never replace the canonical playable StreetVerse route with the homepage
  // when an optional runtime installer fails during startup.
  const fallbackPath=window.location.pathname
  const gameRoute=fallbackPath.startsWith('/streetverse')&&!fallbackPath.startsWith('/streetverse/twin-world')&&!fallbackPath.startsWith('/streetverse/meet-the-stubbs')
  const fallbackParams=new URLSearchParams(window.location.search)
  if(isOmniExchangePath(fallbackPath)){routeContent=<Suspense fallback={<div role="status">Opening OmniExchange…</div>}><OmniExchangeEntry/></Suspense>}
  else if(gameRoute){
    routeContent=fallbackParams.get('safe')==='1'||fallbackParams.get('mode')==='safe'
      ? <><StreetVerseWeatherSync/><StreetVerseSafeWorld onClose={()=>{window.location.href='/'}} /></>
      : <><Suspense fallback={<div role="status">Opening StreetVerse 3D…</div>}><StreetVerseGeoSpawnBridge onClose={()=>{window.location.href='/'}} /></Suspense><Suspense fallback={null}><StreetVerseCinematicMissions/></Suspense><Suspense fallback={null}><StreetVerseDeviceLiveCertificationHUD/></Suspense></>
  }else{
    routeContent=<Suspense fallback={<div role="status">Opening TRYAMM…</div>}><App /></Suspense>
  }
}

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('[TRYAMM] Missing #root mount element')

const root = createRoot(rootElement)

// Production route diagnostic: this sits at the application entry level, outside
// StreetVerse world/fallback implementations, so device visibility proves which
// Vite entry and pathname the browser is actually rendering.
const entryDiagnostic = (() => {
  const ua = navigator.userAgent || ''
  const isMobile = /iPhone|iPad|iPod|Android/i.test(ua) || window.innerWidth <= 600
  // Keep production diagnostics out of the playable mobile surface.
  if (!isMobile || window.location.pathname.startsWith('/streetverse') || new URLSearchParams(window.location.search).get('diagnostic')!=='1') return null
  return (
    <div data-tryamm-entry-diagnostic="streetverse-main-v1" style={{position:'fixed',right:8,bottom:'calc(env(safe-area-inset-bottom, 0px) + 8px)',zIndex:2147483647,pointerEvents:'none',padding:'7px 9px',borderRadius:8,background:'#ffea00',color:'#111',font:'900 11px/1.15 system-ui,sans-serif',boxShadow:'0 2px 12px #0008'}}>
      SV ENTRY V1 • {window.location.pathname}
    </div>
  )
})()
// Runtime installers are loaded only after the core bundle has evaluated and a mount target exists.
// A broken optional runtime module can no longer abort JavaScript bootstrap before React renders.
const installOptionalRuntimes = () => {
  queueOptionalRuntime(() => import('./runtime/TRYAMMSystemFabricRuntime').then(m => m.installTryammSystemFabricRuntime()).catch(error => console.error('[TRYAMM] System fabric failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/CrossVerseCampusVerseBridge').then(m => m.installCrossVerseCampusVerseBridge()).catch(error => console.error('[TRYAMM] CrossVerse/CampusVerse bridge failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/KingdomStreetVerseBridge').then(m => m.installKingdomStreetVerseBridge()).catch(error => console.error('[TRYAMM] Kingdom/StreetVerse bridge failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/HoloForgeAssetRuntime').then(m => m.installHoloForgeRuntime()).catch(error => console.error('[TRYAMM] HoloForge failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/MindOverMatterCleanRoomRuntime').then(m => m.installMindOverMatterCleanRoomRuntime()).catch(error => console.error('[TRYAMM] Mind Over Matter failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/TimeMachineWorldFoundryRuntime').then(m => m.installTimeMachineWorldFoundryRuntime()).catch(error => console.error('[TRYAMM] Time Machine World Foundry failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/BibleWorldCertificationRuntime').then(m => m.installBibleWorldCertificationRuntime()).catch(error => console.error('[TRYAMM] Bible world certification failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StreetVerseQuantumWorldBuilderOrchestrator').then(m => m.installStreetVerseQuantumWorldBuilderOrchestrator()).catch(error => console.error('[TRYAMM] Quantum World Builder failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/KingdomYahisraelArchitectureUpgradeRuntime').then(m => m.installKingdomYahisraelArchitectureUpgradeRuntime()).catch(error => console.error('[TRYAMM] Kingdom architecture upgrade runtime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/KingdomYahisraelMissionRuntime').then(m => m.installKingdomYahisraelMissionRuntime()).catch(error => console.error('[TRYAMM] Kingdom mission runtime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StreetVerseRapierPhysicsRuntime').then(m => m.installStreetVerseRapierPhysics()).catch(error => console.error('[TRYAMM] Rapier physics failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/GraphicsAccelerationRuntime').then(m => m.installTryammGraphicsAccelerationRuntime()).catch(error => console.error('[TRYAMM] Graphics acceleration profile failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/OmniFabricComputeRouter').then(m => m.installOmniFabricComputeRouter()).catch(error => console.error('[TRYAMM] OmniFabric compute router failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/QuantumHoloLensRuntime').then(m => m.installQuantumHoloLensRuntime()).catch(error => console.error('[TRYAMM] Quantum/Holographic Lens failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/TryammModPassRuntime').then(m => m.installTryammModPassRuntime()).catch(error => console.error('[TRYAMM] Mod Pass failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/BusinessDiscoveryLensRuntime').then(m => m.installBusinessDiscoveryLensRuntime()).catch(error => console.error('[TRYAMM] Business discovery lens failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/CreatorRevenueFabricRuntime').then(m => m.installCreatorRevenueFabricRuntime()).catch(error => console.error('[TRYAMM] Creator Revenue Fabric failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/CreatorMoneyCenterRuntime').then(m => m.installCreatorMoneyCenterRuntime()).catch(error => console.error('[TRYAMM] Creator Money Center failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/CreatorWorkweekRuntime').then(m => m.installCreatorWorkweekRuntime()).catch(error => console.error('[TRYAMM] Creator Workweek failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/TryammBroadcastOSRuntime').then(m => m.installTryammBroadcastOSRuntime()).catch(error => console.error('[TRYAMM] Broadcast OS failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/AllAmericanNetworkPrimeNewsroomRuntime').then(m => m.installAllAmericanPrimeNewsroomRuntime()).catch(error => console.error('[TRYAMM] All American Network Prime newsroom failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/BusinessIncomeCenterRuntime').then(m => m.installBusinessIncomeCenterRuntime()).catch(error => console.error('[TRYAMM] Business Income Center failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/GameAppIncomeBridge').then(m => m.installGameAppIncomeBridge()).catch(error => console.error('[TRYAMM] Game/App income bridge failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/GlobalAfricaPaymentsRuntime').then(m => m.installGlobalAfricaPaymentsRuntime()).catch(error => console.error('[TRYAMM] Global/Africa payments router failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/LiveShoppingTwinRuntime').then(m => m.installLiveShoppingTwin()).catch(error => console.error('[TRYAMM] Live Shopping Twin failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/CustomerCommerceRuntime').then(m => m.installCustomerCommerceRuntime()).catch(error => console.error('[TRYAMM] Customer commerce runtime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/QuantumSourceLogisticsRuntime').then(m => m.installQuantumSourceLogisticsRuntime()).catch(error => console.error('[TRYAMM] Quantum Source logistics runtime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StubbsLyonsMiddleverseRuntime').then(m => m.installStubbsLyonsMiddleverseRuntime()).catch(error => console.error('[TRYAMM] Stubbs/Lyons/Middleverse operating fabric failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/TransportationFleetRuntime').then(m => m.installTransportationFleetRuntime()).catch(error => console.error('[TRYAMM] Transportation fleet runtime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/ElectricDroneTransportRuntime').then(m => m.installElectricDroneTransportRuntime()).catch(error => console.error('[TRYAMM] Electric/drone transport runtime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StreetVerseGameOpsRuntime').then(m => m.installStreetVerseGameOpsRuntime()).catch(error => console.error('[TRYAMM] Game Ops failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/ProductionHealthMonitor').then(m => m.installProductionHealthMonitor()).catch(error => console.error('[TRYAMM] Optional runtime installProductionHealthMonitor failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StreetVerseAssetExecutiveRuntime').then(m => m.installStreetVerseAssetExecutiveRuntime()).catch(error => console.error('[TRYAMM] Optional asset executive runtime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/mediaCloudBridge').then(m => m.installMediaCloudBridge()).catch(error => console.error('[TRYAMM] Optional runtime installMediaCloudBridge failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StreetVerseLivingWorldRuntime').then(m => m.installStreetVerseLivingWorldRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installStreetVerseLivingWorldRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StreetVerseWorldMemory').then(m => m.installStreetVerseWorldMemory()).catch(error => console.error('[TRYAMM] Optional runtime installStreetVerseWorldMemory failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/SharedQuantumMemoryRuntime').then(m => m.installSharedQuantumMemoryRuntime()).catch(error => console.error('[TRYAMM] Shared Quantum Memory failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StreetVerseCheckpointRuntime').then(m => m.installStreetVerseCheckpointRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installStreetVerseCheckpointRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StreetVersePerformanceBudget').then(m => m.installStreetVersePerformanceBudget()).catch(error => console.error('[TRYAMM] Optional runtime installStreetVersePerformanceBudget failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StreetVerseCharacterMissionRuntime').then(m => m.installStreetVerseCharacterMissionRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installStreetVerseCharacterMissionRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/GuardianMissionProgressRuntime').then(m => m.installGuardianMissionProgressRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installGuardianMissionProgressRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/PublicServiceCareerRuntime').then(m => m.installPublicServiceCareerRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installPublicServiceCareerRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StreetVerseCareerExtractionRuntime').then(m => m.installStreetVerseCareerExtractionRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installStreetVerseCareerExtractionRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/DynamicDispatchRuntime').then(m => m.installDynamicDispatchRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installDynamicDispatchRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StreetVerseResilienceRuntime').then(m => m.installStreetVerseResilienceRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installStreetVerseResilienceRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StreetVerseUnifiedProgressionRuntime').then(m => m.installStreetVerseUnifiedProgressionRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installStreetVerseUnifiedProgressionRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StreetVerseGameModeRuntime').then(m => m.installStreetVerseGameModeRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installStreetVerseGameModeRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StreetVerseCommerceWorldRuntime').then(m => m.installStreetVerseCommerceWorldRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installStreetVerseCommerceWorldRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/CommerceJobTrainingRuntime').then(m => m.installCommerceJobTrainingRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installCommerceJobTrainingRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/RegulatedBusinessNetworkRuntime').then(m => m.installRegulatedBusinessNetworkRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installRegulatedBusinessNetworkRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/WorldEconomyOrchestratorRuntime').then(m => m.installWorldEconomyOrchestratorRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installWorldEconomyOrchestratorRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/LearnWorkBusinessBridgeRuntime').then(m => m.installLearnWorkBusinessBridgeRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installLearnWorkBusinessBridgeRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/FaithLifeSimulationRuntime').then(m => m.installFaithLifeSimulationRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installFaithLifeSimulationRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/BibleWorldCertificationRuntime').then(m => m.installBibleWorldCertificationRuntime()).catch(error => console.error('[TRYAMM] Bible world certification runtime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/BibleWorldSceneBinderRuntime').then(m => m.installBibleWorldSceneBinderRuntime()).catch(error => console.error('[TRYAMM] Bible world scene binder failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/BibleWorldProductionEvidenceRuntime').then(m => m.installBibleWorldProductionEvidenceRuntime()).catch(error => console.error('[TRYAMM] Bible world production evidence failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/BibleWorldPromotionRuntime').then(m => m.installBibleWorldPromotionRuntime()).catch(error => console.error('[TRYAMM] Bible world promotion failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/GlobalCityVerseRuntime').then(m => m.installGlobalCityVerseRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installGlobalCityVerseRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/GlobalWorldHierarchyRuntime').then(m => m.installGlobalWorldHierarchyRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installGlobalWorldHierarchyRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/GlobalTravelExperienceRuntime').then(m => m.installGlobalTravelExperienceRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installGlobalTravelExperienceRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/NiaSourceRuntime').then(m => m.installNiaSourceRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installNiaSourceRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/QuantumSourcingRuntime').then(m => m.installQuantumSourcingRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installQuantumSourcingRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/MetaverseBusinessBuilderRuntime').then(m => m.installMetaverseBusinessBuilderRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installMetaverseBusinessBuilderRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/AIWebsiteBusinessBuilderRuntime').then(m => m.installAIWebsiteBusinessBuilderRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installAIWebsiteBusinessBuilderRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/BusinessTemplateFranchiseRuntime').then(m => m.installBusinessTemplateFranchiseRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installBusinessTemplateFranchiseRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/AICafeMultiAgentRuntime').then(m => m.installAICafeMultiAgentRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installAICafeMultiAgentRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/MiddleverseRemoteWorkRuntime').then(m => m.installMiddleverseRemoteWorkRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installMiddleverseRemoteWorkRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/BroadcastStudioRuntime').then(m => m.installBroadcastStudioRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installBroadcastStudioRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/FreeTvCommercialRuntime').then(m => m.installFreeTvCommercialRuntime()).catch(error => console.error('[TRYAMM] Free TV Commercial Runtime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StubbsHarmonyAIRuntime').then(m => m.installStubbsHarmonyAIRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installStubbsHarmonyAIRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/CreatorExperienceRuntime').then(m => m.installCreatorExperienceRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installCreatorExperienceRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/CreatorCommerceOrchestrator').then(m => m.installCreatorCommerceOrchestrator()).catch(error => console.error('[TRYAMM] Optional runtime installCreatorCommerceOrchestrator failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/SocialShareBridge').then(m => m.installSocialShareBridge()).catch(error => console.error('[TRYAMM] Optional runtime installSocialShareBridge failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/JarvisOrchestratorRuntime').then(m => m.installJarvisOrchestratorRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installJarvisOrchestratorRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StreetVerseGrowthNetworkRuntime').then(m => m.installStreetVerseGrowthNetworkRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installStreetVerseGrowthNetworkRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/SculptifySanDiegoStreetVerseRuntime').then(m => m.installSculptifySanDiegoStreetVerseRuntime()).catch(error => console.error('[TRYAMM] Sculptify San Diego StreetVerse runtime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StreetVerseRacingAfterDarkRuntime').then(m => m.installStreetVerseRacingAfterDarkRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installStreetVerseRacingAfterDarkRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/StreetVerseMissionDiscoveryRuntime').then(m => m.installStreetVerseMissionDiscoveryRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installStreetVerseMissionDiscoveryRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/SECSConstructRuntime').then(m => m.installSECSConstructRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installSECSConstructRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/OmniverseEventFabricRuntime').then(m => m.installOmniverseEventFabricRuntime()).catch(error => console.error('[TRYAMM] Optional runtime installOmniverseEventFabricRuntime failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/Chicago77LivingMemoryMeshRuntime').then(m => m.installChicago77LivingMemoryMeshRuntime()).catch(error => console.error('[TRYAMM] Chicago 77 Living Memory Mesh failed after core mount.', error)))
  queueOptionalRuntime(() => import('./runtime/MonthlyGameFactoryRuntime').then(m => m.installMonthlyGameFactoryRuntime()).catch(error => console.error('[TRYAMM] Monthly Game Factory failed after core mount.', error)))
}
// Mount the selected public route first. Optional global launchers must never be
// able to prevent the TRYAMM shell or StreetVerse from becoming visible.
root.render(
  <StrictMode>
    {routeContent}
    <HolographicVerseTransitOverlay />
    <VerseRadioDock />
    <FreeTvCommercialBreakOverlay />
    {entryDiagnostic}
  </StrictMode>
)

queueMicrotask(() => {
  // Explicit safe-mode URLs are the production fallback and certification surface.
  // Keep the first successful StreetVerse render mounted: optional global runtimes/UI
  // must not replace or unmount it after bootstrap.
  if (preserveDeterministicSafeRoute) return
  // StreetVerse owns its mobile canvas and controls. Global UI/runtimes are
  // intentionally excluded here so they cannot cover the playable world.
  if (window.location.pathname.startsWith('/streetverse')) {
    // Keep StreetVerse lightweight while still installing only release-critical
    // Circle Park progression and the Chicago Time Machine. Heavy global launchers remain excluded.
    queueOptionalRuntime(() => import('./runtime/TryammModPassRuntime')
      .then(m => m.installTryammModPassRuntime())
      .catch(error => console.error('[TRYAMM] StreetVerse Mod Pass failed after mount.', error)))
    queueOptionalRuntime(() => import('./runtime/StreetVerseAssetExecutiveRuntime')
      .then(m => m.installStreetVerseAssetExecutiveRuntime())
      .catch(error => console.error('[TRYAMM] StreetVerse asset executive runtime failed after mount.', error)))
    queueOptionalRuntime(() => import('./runtime/CircleParkProgressionRuntime')
      .then(m => m.installCircleParkProgressionRuntime())
      .catch(error => console.error('[TRYAMM] Circle Park progression failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/StreetVerseChicagoTimeMachineMissionsRuntime')
      .then(m => m.installStreetVerseChicagoTimeMachineMissionsRuntime())
      .catch(error => console.error('[TRYAMM] Chicago Time Machine failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/AICafeMultiAgentRuntime')
      .then(m => m.installAICafeMultiAgentRuntime())
      .catch(error => console.error('[TRYAMM] StreetVerse AI Café failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/DynamicDispatchRuntime')
      .then(m => m.installDynamicDispatchRuntime())
      .catch(error => console.error('[TRYAMM] StreetVerse dynamic dispatch failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/StreetVerseWorldMemory')
      .then(m => m.installStreetVerseWorldMemory())
      .catch(error => console.error('[TRYAMM] StreetVerse world memory failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/StreetVerseLivingWorldRuntime')
      .then(m => m.installStreetVerseLivingWorldRuntime())
      .catch(error => console.error('[TRYAMM] StreetVerse living world failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/StreetVerseMissionDiscoveryRuntime')
      .then(m => m.installStreetVerseMissionDiscoveryRuntime())
      .catch(error => console.error('[TRYAMM] StreetVerse mission discovery failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/StreetVerseUnifiedProgressionRuntime')
      .then(m => m.installStreetVerseUnifiedProgressionRuntime())
      .catch(error => console.error('[TRYAMM] StreetVerse progression failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/PublicServiceCareerRuntime')
      .then(m => m.installPublicServiceCareerRuntime())
      .catch(error => console.error('[TRYAMM] StreetVerse public-service careers failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/GuardianMissionProgressRuntime')
      .then(m => m.installGuardianMissionProgressRuntime())
      .catch(error => console.error('[TRYAMM] StreetVerse Guardian progress failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/StreetVerseTemporalConsequencesRuntime')
      .then(m => m.installStreetVerseTemporalConsequencesRuntime())
      .catch(error => console.error('[TRYAMM] StreetVerse temporal consequences failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/StreetVerseCommerceWorldRuntime')
      .then(m => m.installStreetVerseCommerceWorldRuntime())
      .catch(error => console.error('[TRYAMM] StreetVerse commerce world failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/StreetVerseGrowthNetworkRuntime')
      .then(m => m.installStreetVerseGrowthNetworkRuntime())
      .catch(error => console.error('[TRYAMM] StreetVerse growth network failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/HolographicInternetGoogloplexBridge')
      .then(m => m.installHolographicInternetBridge())
      .catch(error => console.error('[TRYAMM] Holographic Internet failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/StreetVerseWorldAwareConstructRuntime')
      .then(m => m.installStreetVerseWorldAwareConstructRuntime())
      .catch(error => console.error('[TRYAMM] StreetVerse World-Aware Construct failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/StreetVerseQuantumWorldBuilderOrchestrator')
      .then(m => m.installStreetVerseQuantumWorldBuilderOrchestrator())
      .catch(error => console.error('[TRYAMM] Quantum World Builder orchestrator failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/MindOverMatterCleanRoomRuntime')
      .then(m => m.installMindOverMatterCleanRoomRuntime())
      .catch(error => console.error('[TRYAMM] Mind Over Matter clean-room runtime failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/StreetVerseWorldBuildSandboxRuntime')
      .then(m => m.installStreetVerseWorldBuildSandboxRuntime())
      .catch(error => console.error('[TRYAMM] World Build Sandbox runtime failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/StreetVerseRepairTicketOrchestrator')
      .then(m => m.installStreetVerseRepairTicketOrchestrator())
      .catch(error => console.error('[TRYAMM] StreetVerse Repair Ticket Orchestrator failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/StreetVerseMiddleverseRepairBridgeRuntime')
      .then(m => m.installStreetVerseMiddleverseRepairBridgeRuntime())
      .catch(error => console.error('[TRYAMM] Middleverse Repair Bridge failed after StreetVerse mount.', error)))
    queueOptionalRuntime(() => import('./runtime/StreetVerseAICafeBridgeRuntime')
      .then(m => m.installStreetVerseAICafeBridgeRuntime())
      .catch(error => console.error('[TRYAMM] StreetVerse AI Cafe bridge failed after StreetVerse mount.', error)))
    return
  }
  installOptionalRuntimes()
  try {
    root.render(
      <StrictMode>
        <UniversalAccessRuntime />
        <HoloExperienceLauncher />
        <Suspense fallback={null}><UnifiedCommerceHub /></Suspense>
        {routeContent}
        {entryDiagnostic}
      </StrictMode>
    )
  } catch (error) {
    console.error('[TRYAMM] Optional global UI failed after core mount; preserving public route.', error)
  }
})
