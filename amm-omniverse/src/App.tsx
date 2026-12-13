import { lazy, Suspense, useEffect, useState } from 'react'
import { useGameStore } from './game/state/useGameStore'
import { NotifToast } from './components/UIScreens'
import TryAMMHome from './components/TryAMMHome'
import InstallPrompt from './components/InstallPrompt'
import { BennieButton } from './components/BennieChatbot'
import { SwipeNavigator, SwipeTutorial } from './components/SwipeNavigator'
import LivingWorldsBridge from './components/LivingWorldsBridge'
import StreetVerseMobileErrorBoundary from './components/StreetVerseMobileErrorBoundary'
import './styles.css'

const GameVerseControllerLauncher = lazy(() => import('./components/GameVerseControllerLauncher'))
const CityView = lazy(() => import('./components/CityView'))
const AICommonsOnePush = lazy(() => import('./components/AICommonsOnePush'))
const StreetVerseCommonsNpcFactory = lazy(() => import('./components/StreetVerseCommonsNpcFactory'))
const OmniCare360CareAccess = lazy(() => import('./components/OmniCare360CareAccess'))
const TRYAMMComplianceCenter = lazy(() => import('./components/TRYAMMComplianceCenter'))
const DefenseContractReadinessCenter = lazy(() => import('./components/DefenseContractReadinessCenter'))
const AllAmericanShowcaseHub = lazy(() => import('./components/AllAmericanShowcaseHub'))
const SoulAscensionMobileStage = lazy(() => import('./components/SoulAscensionMobileStage'))
const RaymondJarreauLaunchPreview = lazy(() => import('./components/RaymondJarreauLaunchPreview'))
const AllAmericanFinancialAcademyHub = lazy(() => import('./components/AllAmericanFinancialAcademyHub'))
const SportsRealm = lazy(() => import('./components/RealmScreens').then(m => ({ default: m.SportsRealm })))
const MarketplaceRealm = lazy(() => import('./components/RealmScreens').then(m => ({ default: m.MarketplaceRealm })))
const MusicRealm = lazy(() => import('./components/RealmScreens').then(m => ({ default: m.MusicRealm })))
const FaithRealm = lazy(() => import('./components/RealmScreens').then(m => ({ default: m.FaithRealm })))
const BlockchainRealm = lazy(() => import('./components/RealmScreens').then(m => ({ default: m.BlockchainRealm })))
const PricingScreen = lazy(() => import('./components/PricingScreen'))
const HoloverseHub = lazy(() => import('./components/HoloverseHub'))
const BennieChat = lazy(() => import('./components/BennieChat'))
const OmniverseCommandCenter = lazy(() => import('./components/OmniverseCommandCenter'))
const AdvancedWorldSystems = lazy(() => import('./components/AdvancedWorldSystems'))
const KingdomsPressOperations = lazy(() => import('./components/KingdomsPressOperations'))
const FaithVerseBibleHub = lazy(() => import('./components/FaithVerseBibleHub'))
const ImmersiveWorldViewport = lazy(() => import('./components/ImmersiveWorldViewport'))
const AICafeRestaurant = lazy(() => import('./components/AICafeRestaurant'))
const SchoolNetworkPortal = lazy(() => import('./components/SchoolNetworkPortal'))
const HoloServicesHub = lazy(() => import('./components/HoloServicesHub'))
const HoloCoreCenter = lazy(() => import('./components/HoloCoreCenter'))
const FamilyLegacyHub = lazy(() => import('./components/FamilyLegacyHub'))
const QuantumEngineCenter = lazy(() => import('./components/QuantumEngineCenter'))
const SecurityCenter = lazy(() => import('./components/SecurityCenter'))
const OmniWearCenter = lazy(() => import('./components/OmniWearCenter'))
const TryAMMConnectCenter = lazy(() => import('./components/TryAMMConnectCenter'))
const EconomicLoopCenter = lazy(() => import('./components/EconomicLoopCenter'))
const CreatorMoneyCenter = lazy(() => import('./components/CreatorMoneyCenter'))
const BusinessIncomeCenter = lazy(() => import('./components/BusinessIncomeCenter'))
const TRYAMMContractingCenter = lazy(() => import('./components/TRYAMMContractingCenter'))
const AllAmericanOmnichannelCenter = lazy(() => import('./components/AllAmericanOmnichannelCenter'))
const HolographicGalleryCenter = lazy(() => import('./components/HolographicGalleryCenter'))
const HoloFridge = lazy(() => import('./components/HoloFridge'))
const HoloLabGateway = lazy(() => import('./components/HoloLabGateway'))
const LogisticsFreightCommandCenter = lazy(() => import('./components/LogisticsFreightCommandCenter'))
const ElSaturnBusinessRevenueCenter = lazy(() => import('./components/ElSaturnBusinessRevenueCenter'))
const QuantumZoomViewer = lazy(() => import('./components/QuantumZoomViewer'))
const NextDevelopmentTargetCenter = lazy(() => import('./components/NextDevelopmentTargetCenter'))
const QuantumTagArena = lazy(() => import('./components/QuantumTagArena'))
const ProAudioSuite = lazy(() => import('./components/ProAudioSuite'))
const SignLanguageHub = lazy(() => import('./components/SignLanguageHub'))
const AccessibilityRemoteHub = lazy(() => import('./components/AccessibilityRemoteHub'))
const LiveCenter = lazy(() => import('./components/LiveCenter'))
const StreamStudioFX = lazy(() => import('./components/StreamStudioFX'))
const QuantumLagBuster = lazy(() => import('./components/QuantumLagBuster'))
const QuantumBeatCenter = lazy(() => import('./components/QuantumBeatCenter'))
const OTTIsaiahTV = lazy(() => import('./components/OTTIsaiahTV'))
const StarStudioCenter = lazy(() => import('./components/StarStudioCenter'))
const Aniyah64TrackStudio = lazy(() => import('./components/Aniyah64TrackStudio'))
const HoloPlayCard = lazy(() => import('./components/HoloPlayCard'))
const CrossVerseCreatorEconomyCenter = lazy(() => import('./components/CrossVerseCreatorEconomyCenter'))
const TryammTvHome = lazy(() => import('./components/TryammTvHome'))
const PoyoAIStudio = lazy(() => import('./components/PoyoAIStudio'))
const PropertyVerseCenter = lazy(() => import('./components/PropertyVerseCenter'))
const HoloStyleCenter = lazy(() => import('./components/HoloStyleCenter'))
const StaysAgencyFamilyHub = lazy(() => import('./components/StaysAgencyFamilyHub'))
const SparrowMapCenter = lazy(() => import('./components/SparrowMapCenter'))
const BJStubbsV7Viewer = lazy(() => import('./components/BJStubbsV7Viewer'))
const HoloGPTAssistant = lazy(() => import('./components/HoloGPTAssistant'))

export default function App() {
  const screen = useGameStore(s => s.screen)
  const setScreen = useGameStore(s => s.setScreen)
  const [showVolcanoControls,setShowVolcanoControls] = useState(() => window.location.pathname.replace(/\/+$/, '') === '/volcano-controls')
  const [showAICommons, setShowAICommons] = useState(false)
  const [showOmniCare360, setShowOmniCare360] = useState(false)
  const [showCompliance, setShowCompliance] = useState(false)
  const [showDefenseReadiness, setShowDefenseReadiness] = useState(() => ['/defense-contracting','/defense-readiness','/cmmc-readiness'].includes(window.location.pathname.replace(/\/+$/, '')))
  const [showAllAmericanShowcase, setShowAllAmericanShowcase] = useState(false)
  const [showSoulAscensionStage, setShowSoulAscensionStage] = useState(false)
  const [showRaymondLaunch, setShowRaymondLaunch] = useState(false)
  const [showFinancialAcademy, setShowFinancialAcademy] = useState(false)
  const [showPricing, setShowPricing] = useState(false)
  const [showHoloverse, setShowHoloverse] = useState(false)
  const [showBennie, setShowBennie] = useState(false)
  const [showProAudio, setShowProAudio] = useState(false)
  const [showOmniverse, setShowOmniverse] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [showPress, setShowPress] = useState(false)
  const [showFaithBible, setShowFaithBible] = useState(() => ['/metaverse-bible','/ethiopian-bible','/faithverse','/faithverse-study'].includes(window.location.pathname.replace(/\/+$/, '')))
  const [showImmersive, setShowImmersive] = useState(false)
  const [showCafe, setShowCafe] = useState(false)
  const [showSchoolNetwork, setShowSchoolNetwork] = useState(false)
  const [showHoloServices, setShowHoloServices] = useState(false)
  const [showHoloCore, setShowHoloCore] = useState(false)
  const [showFamilyLegacy, setShowFamilyLegacy] = useState(false)
  const [showQuantumEngine, setShowQuantumEngine] = useState(false)
  const [showSignLanguage, setShowSignLanguage] = useState(false)
  const [showAccessibilityRemote, setShowAccessibilityRemote] = useState(false)
  const [showLive, setShowLive] = useState(false)
  const [showStreamFX, setShowStreamFX] = useState(false)
  const [showLagBuster, setShowLagBuster] = useState(false)
  const [showQuantumBeat, setShowQuantumBeat] = useState(false)
  const [showOTT, setShowOTT] = useState(false)
  const [showStarStudio, setShowStarStudio] = useState(false)
  const [showAniyahStudio, setShowAniyahStudio] = useState(false)
  const [showHoloPlayCard, setShowHoloPlayCard] = useState(false)
  const [showCrossVerseEconomy, setShowCrossVerseEconomy] = useState(false)
  const [showTryammTv, setShowTryammTv] = useState(false)
  const [showSecurity, setShowSecurity] = useState(false)
  const [showOmniWear, setShowOmniWear] = useState(false)
  const [showConnect, setShowConnect] = useState(false)
  const [showPoyo, setShowPoyo] = useState(false)
  const [showEconomicLoop, setShowEconomicLoop] = useState(false)
  const [showCreatorMoney, setShowCreatorMoney] = useState(false)
  const [showBusinessIncome, setShowBusinessIncome] = useState(false)
  const [showContractingCenter, setShowContractingCenter] = useState(() => ['/government-contracts','/contracting','/supplier-diversity'].includes(window.location.pathname.replace(/\/+$/, '')))
  const [showOmnichannelCommerce, setShowOmnichannelCommerce] = useState(false)
  const [showHoloGallery, setShowHoloGallery] = useState(false)
  const [showHoloFridge, setShowHoloFridge] = useState(false)
  const [showHoloLab, setShowHoloLab] = useState(false)
  const [showLogisticsFreight, setShowLogisticsFreight] = useState(false)
  const [showElSaturnRevenue, setShowElSaturnRevenue] = useState(false)
  const [showQuantumZoom, setShowQuantumZoom] = useState(false)
  const [showNextDevelopment, setShowNextDevelopment] = useState(false)
  const [showQuantumTag, setShowQuantumTag] = useState(false)
  const [showPropertyVerse, setShowPropertyVerse] = useState(false)
  const [showHoloStyle, setShowHoloStyle] = useState(false)
  const [showStaysAgencyFamily, setShowStaysAgencyFamily] = useState(false)
  const [staysAgencyFamilyInitialTab, setStaysAgencyFamilyInitialTab] = useState<'stays'|'passport'>('stays')
  const [showNexus, setShowNexus] = useState(false)
  const [showQuickTools, setShowQuickTools] = useState(false)
  const [clearStreetVerseView, setClearStreetVerseView] = useState(false)
  const [showSparrowMap, setShowSparrowMap] = useState(false)
  const [showBJViewer, setShowBJViewer] = useState(() => ['/bj-v7-preview','/bj-v8-preview','/bj-v9-preview','/bj-v10-preview','/bj-preview'].includes(window.location.pathname.replace(/\/+$/, '')))
  const [showSwipeTip, setShowSwipeTip] = useState(() => !localStorage.getItem('amm_swiped'))
  const [showHoloGPT, setShowHoloGPT] = useState(() => new URLSearchParams(window.location.search).get('open') === 'hologpt')

  const navigateTryAMM = (path:string) => {
    const route = (path || '/').replace(/\/+$/, '') || '/'
    if (route === '/') { setScreen('intro'); return }
    if (route === '/metaverse-bible' || route === '/ethiopian-bible' || route === '/faithverse' || route === '/faithverse-study') { setShowFaithBible(true); return }
    if (route === '/streetverse' || route === '/starverse' || route === '/kingdom' || route === '/kingdom-of-yahisrael' || route === '/kingdom-workbook' || route === '/yahisrael' || route === '/judah' || route === '/where-heaven-meets-earth' || route === '/my-world' || route === '/we-are-the-world') { window.location.href = route; return }
    if (route === '/bj-v7-preview' || route === '/bj-v8-preview' || route === '/bj-v9-preview' || route === '/bj-v10-preview' || route === '/bj-preview') { setShowBJViewer(true); return }
    if (route === '/mobility360' || route === '/mobility360.html') { window.location.href='/mobility360.html'; return }
    if (route === '/mobility360-learn' || route === '/mobility360-learn.html') { window.location.href='/mobility360-learn.html'; return }
    if (route === '/marketplace') { setScreen('marketplace'); return }
    if (route === '/music' || route === '/musicverse') { setScreen('music'); return }
    if (route === '/aniyah-studio' || route === '/64-track-studio') { setShowAniyahStudio(true); return }
    if (route === '/sports' || route === '/sportverse') { setScreen('sports'); return }
    if (route === '/faith') { setScreen('faith'); return }
    if (route === '/blockchain') { setScreen('blockchain'); return }
    if (route === '/city') { setScreen('city'); return }
    if (route === '/propertyverse') { setShowPropertyVerse(true); return }
    if (route === '/earnings' || route === '/creator-money') { setShowCreatorMoney(true); return }
    if (route === '/business-income' || route === '/merchant-money') { setShowBusinessIncome(true); return }
    if (route === '/government-contracts' || route === '/contracting' || route === '/supplier-diversity') { setShowContractingCenter(true); return }
    if (route === '/defense-contracting' || route === '/defense-readiness' || route === '/cmmc-readiness') { setShowDefenseReadiness(true); return }
    if (route === '/all-american-store' || route === '/omnichannel') { setShowOmnichannelCommerce(true); return }
    if (route === '/holo-gallery') { setShowHoloGallery(true); return }
    if (route === '/holo-fridge' || route === '/holo-cold-vault') { setShowHoloFridge(true); return }
    if (route === '/holo-lab' || route === '/holo-labs') { setShowHoloLab(true); return }
    if (route === '/time-machine-foundry' || route === '/chrono-foundry' || route === '/world-foundry') { window.location.href='/time-machine-foundry'; return }
    if (route === '/logistics-freight' || route === '/freight') { setShowLogisticsFreight(true); return }
    if (route === '/business-revenue' || route === '/saas') { setShowElSaturnRevenue(true); return }
    if (route === '/holoverse') { setShowHoloverse(true); return }
    if (route === '/spaceverse' || route === '/metaverse' || route === '/multiverse' || route === '/time-machine') { setShowAdvanced(true); return }
    if (route === '/cyberverse') { setShowSecurity(true); return }
    if (route === '/creatorverse') { setShowPoyo(true); return }
    if (route === '/businessverse') { window.location.href = '/business'; return }
    if (route === '/educationverse' || route === '/all-american-university') { setShowSchoolNetwork(true); return }
    if (route === '/legacyverse') { setShowFamilyLegacy(true); return }
    if (route === '/connect') { setShowConnect(true); return }
    if (route === '/tv' || route === '/tryamm-tv') { setShowTryammTv(true); return }
    if (route === '/isaiah-ai-tv') { setShowOTT(true); return }
    if (route === '/volcano-controls') { setShowVolcanoControls(true); return }
    if (route === '/gameverse') {
      const show = (window as any).__showGameVerse
      if (typeof show === 'function') show()
      else window.setTimeout(() => window.dispatchEvent(new CustomEvent('tryamm:gameverse-open')), 0)
      return
    }
    if (route === '/middleverse') {
      const show = (window as any).__showMiddleverseWorkstation
      if (typeof show === 'function') show()
      else window.setTimeout(() => window.dispatchEvent(new Event('tryamm:middleverse-open')), 0)
      return
    }
    window.location.href = path
  }
  ;(window as any).__tryammNavigate = navigateTryAMM

  // TRYAMM public realm deep-link routing + cross-route mobile release intent.
  // StreetVerse stays clean; its compact controls return here only when a full
  // shell surface is requested.
  useEffect(() => {
    const route = (window.location.pathname || '/').replace(/\/+$/, '') || '/'
    const routeAliases = new Set([
      '/marketplace','/music','/musicverse','/aniyah-studio','/64-track-studio','/sports','/sportverse','/faith','/blockchain','/city',
      '/propertyverse','/defense-contracting','/defense-readiness','/cmmc-readiness','/earnings','/creator-money','/business-income','/merchant-money','/all-american-store','/omnichannel','/holo-gallery','/holo-fridge','/holo-cold-vault','/holo-lab','/holo-labs','/logistics-freight','/freight','/business-revenue','/saas','/holoverse','/spaceverse','/cyberverse','/creatorverse','/businessverse',
      '/educationverse','/all-american-university','/gameverse','/middleverse','/metaverse','/multiverse','/time-machine',
      '/legacyverse','/connect','/tv','/tryamm-tv','/isaiah-ai-tv','/bj-v7-preview','/bj-v8-preview','/bj-v9-preview','/bj-v10-preview','/bj-preview'
    ])
    if (routeAliases.has(route)) navigateTryAMM(route)

    const params = new URLSearchParams(window.location.search)
    const open = params.get('open')
    if (open === 'holoverse') setShowHoloverse(true)
    else if (open === 'holofon') setShowConnect(true)
    else if (open === 'tv') setShowTryammTv(true)
    else if (open === 'isaiah-ai-tv') setShowOTT(true)
    else if (open === 'sparrow') setShowSparrowMap(true)
    else if (open === 'carousel') window.setTimeout(() => window.dispatchEvent(new Event('tryamm:holo-carousel-open')), 0)
    else if (open === 'gameverse') window.setTimeout(() => window.dispatchEvent(new CustomEvent('tryamm:gameverse-open')), 0)
    else if (open === 'middleverse') window.setTimeout(() => window.dispatchEvent(new Event('tryamm:middleverse-open')), 0)
    else if (open) return

    if (open) {
      params.delete('open')
      const search = params.toString()
      window.history.replaceState({}, '', window.location.pathname + (search ? '?' + search : '') + window.location.hash)
    }
  }, [])

  ;(window as any).__showPricing = () => setShowPricing(true)
  ;(window as any).__showHoloverse = () => setShowHoloverse(true)
  ;(window as any).__showBennie = () => setShowBennie(true)
  ;(window as any).__showHoloGPT = () => { setShowHoloGPT(true); window.dispatchEvent(new Event('tryamm:open-hologpt')) }
  ;(window as any).__showMobility360 = () => { window.location.href='/mobility360.html' }
  ;(window as any).__showProAudio = () => setShowProAudio(true)
  ;(window as any).__showOmniverse = () => setShowOmniverse(true)
  ;(window as any).__showAdvancedWorlds = () => setShowAdvanced(true)
  ;(window as any).__showSpaceVerse = () => setShowAdvanced(true)
  ;(window as any).__showPropertyVerse = () => setShowPropertyVerse(true)
  ;(window as any).__showHoloStyle = () => setShowHoloStyle(true)
  ;(window as any).__showStaysAgencyFamily = () => { setStaysAgencyFamilyInitialTab('stays'); setShowStaysAgencyFamily(true) }
  ;(window as any).__showSetApartPassport = () => { setStaysAgencyFamilyInitialTab('passport'); setShowStaysAgencyFamily(true) }
  ;(window as any).__showKingdomsPress = () => setShowPress(true)
  ;(window as any).__showFaithVerseBible = () => setShowFaithBible(true)
  ;(window as any).__showImmersiveWorlds = () => setShowImmersive(true)
  ;(window as any).__showAICafe = () => setShowCafe(true)
  ;(window as any).__showSchoolNetwork = () => setShowSchoolNetwork(true)
  ;(window as any).__showHoloServices = () => setShowHoloServices(true)
  ;(window as any).__showHoloCore = () => setShowHoloCore(true)
  ;(window as any).__showFamilyLegacy = () => setShowFamilyLegacy(true)
  ;(window as any).__showQuantumEngine = () => setShowQuantumEngine(true)
  ;(window as any).__showSignLanguage = () => setShowSignLanguage(true)
  ;(window as any).__showOmniAccess = () => setShowAccessibilityRemote(true)
  ;(window as any).__showTryAMMLive = () => setShowLive(true)
  ;(window as any).__showStreamStudioFX = () => setShowStreamFX(true)
  ;(window as any).__showQuantumLagBuster = () => setShowLagBuster(true)
  ;(window as any).__showQuantumBeat = () => setShowQuantumBeat(true)
  ;(window as any).__showIsaiahTV = () => setShowOTT(true)
  ;(window as any).__showStarStudio = () => setShowStarStudio(true)
  ;(window as any).__showAllAmericanShowcase = () => setShowAllAmericanShowcase(true)
  ;(window as any).__showSoulAscensionStage = () => setShowSoulAscensionStage(true)
  ;(window as any).__showRaymondLaunch = () => setShowRaymondLaunch(true)
  ;(window as any).__showFinancialAcademy = () => setShowFinancialAcademy(true)
  ;(window as any).__showAICommons = () => setShowAICommons(true)
  ;(window as any).__showOmniCare360 = () => setShowOmniCare360(true)
  ;(window as any).__showCompliance = () => setShowCompliance(true)
  ;(window as any).__showAniyah64TrackStudio = () => setShowAniyahStudio(true)
  ;(window as any).__showHoloPlayCard = () => setShowHoloPlayCard(true)
  ;(window as any).__showCrossVerseEconomy = () => setShowCrossVerseEconomy(true)
  useEffect(()=>{const open=()=>setShowHoloPlayCard(true);window.addEventListener('tryamm:holo-play-card-open',open);return()=>window.removeEventListener('tryamm:holo-play-card-open',open)},[])
  ;(window as any).__showTryammTV = () => setShowTryammTv(true)
  ;(window as any).__showSecurityCenter = () => setShowSecurity(true)
  ;(window as any).__showOmniWear = () => setShowOmniWear(true)
  ;(window as any).__showTryAMMConnect = () => setShowConnect(true)
  ;(window as any).__showHoloFon = () => setShowConnect(true)
  ;(window as any).__showQuantumEmail = () => setShowConnect(true)
  ;(window as any).__showPoyoAI = () => setShowPoyo(true)
  ;(window as any).__showEconomicLoop = () => setShowEconomicLoop(true)
  ;(window as any).__showCreatorMoney = () => setShowCreatorMoney(true)
  ;(window as any).__showBusinessIncome = () => setShowBusinessIncome(true)
  ;(window as any).__showAllAmericanOmnichannel = () => setShowOmnichannelCommerce(true)
  ;(window as any).__showHoloGallery = () => setShowHoloGallery(true)
  ;(window as any).__showHoloFridge = () => setShowHoloFridge(true)
  ;(window as any).__showHoloColdVault = () => setShowHoloFridge(true)
  ;(window as any).__showHoloLab = () => setShowHoloLab(true)
  ;(window as any).__showLogisticsFreight = () => setShowLogisticsFreight(true)
  ;(window as any).__showElSaturnRevenue = () => setShowElSaturnRevenue(true)
  ;(window as any).__showQuantumZoom = () => setShowQuantumZoom(true)
  ;(window as any).__showNextDevelopment = () => setShowNextDevelopment(true)
  ;(window as any).__showQuantumTag = () => setShowQuantumTag(true)
  ;(window as any).__showCommandNexus = () => setShowNexus(true)
  ;(window as any).__showSparrowMap = () => setShowSparrowMap(true)

  const signedIn = screen !== 'intro' && screen !== 'login'
  const shellAvailable = screen !== 'login'
  const isGameplay = screen === 'city'
  const nexusItems = [
    ['👗','HOLOSTYLE FASHION',()=>setShowHoloStyle(true),'BETA'],
    ['TAG','QUANTUM TAG',()=>setShowQuantumTag(true),'BETA'],
    ['∞','ECONOMIC LOOP',()=>setShowEconomicLoop(true),'BETA'],
    ['$','CREATOR MONEY',()=>setShowCreatorMoney(true),'BETA'],
    ['🏪','BUSINESS INCOME',()=>setShowBusinessIncome(true),'BETA'],
    ['🛍','ALL AMERICAN STORE',()=>setShowOmnichannelCommerce(true),'BETA'],
    ['♿','STUBBS MOBILITY 360',()=>{window.location.href='/mobility360.html'},'PREVIEW'],
    ['◈','HOLO GALLERY',()=>setShowHoloGallery(true),'BETA'],
    ['🧊','HOLO FRIDGE',()=>setShowHoloFridge(true),'BETA'],
    ['🧪','HOLO LAB',()=>setShowHoloLab(true),'BETA'],
    ['⏳','TIME MACHINE FOUNDRY',()=>{window.location.href='/time-machine-foundry'},'BETA'],
    ['🚛','LOGISTICS + FREIGHT',()=>setShowLogisticsFreight(true),'BETA'],
    ['💼','BUSINESS REVENUE',()=>setShowElSaturnRevenue(true),'BETA'],
    ['🛡','SECURITY',()=>setShowSecurity(true),'LIVE'],
    ['AI','POYO AI STUDIO',()=>setShowPoyo(true),'BETA'],
    ['LAB','HOLO LABS',()=>setShowNextDevelopment(true),'BETA'],
    ['📡','TRYAMM CONNECT',()=>setShowConnect(true),'BETA'],
    ['📱','HOLO FON',()=>setShowConnect(true),'BETA'],
    ['✉','QUANTUM EMAIL',()=>setShowConnect(true),'BETA'],
    ['◉','OMNIVERSE',()=>setShowOmniverse(true),'BETA'],
    ['🏠','PROPERTYVERSE',()=>setShowPropertyVerse(true),'BETA'],
    ['🏡','STAYS · AGENCY · FAMILY',()=>{setStaysAgencyFamilyInitialTab('stays');setShowStaysAgencyFamily(true)},'BETA'],
    ['✦','SET APART PASSPORT',()=>{setStaysAgencyFamilyInitialTab('passport');setShowStaysAgencyFamily(true)},'PROTECTED'],
    ['◎','HOLO CORE',()=>setShowHoloCore(true),'BETA'],
    ['✦','HOLO SERVICES',()=>setShowHoloServices(true),'BETA'],
    ['⌚','OMNIWEAR',()=>setShowOmniWear(true),'BETA'],
    ['☕','AI CAFÉ',()=>setShowCafe(true),'BETA'],
    ['🎓','SCHOOL NETWORK',()=>setShowSchoolNetwork(true),'BETA'],
    ['◈','MY WORLD / IMMERSIVE',()=>setShowImmersive(true),'BETA'],
    ['SPACE','SPACEVERSE • TIME',()=>setShowAdvanced(true),'BETA'],
    ['🔭','QUANTUM ZOOM',()=>setShowQuantumZoom(true),'BETA'],
    ['MAP','SPARROW MAP',()=>setShowSparrowMap(true),'BETA'],
    ['ROAD','NEXT BUILD',()=>setShowNextDevelopment(true),'BETA'],
    ['📚','KINGDOMS PRESS',()=>setShowPress(true),'BETA'],
    ['♜','FAMILY LEGACY',()=>setShowFamilyLegacy(true),'BETA'],
    ['⚛','QUANTUM ENGINE',()=>setShowQuantumEngine(true),'BETA'],
    ['🤟','SIGN LANGUAGE',()=>setShowSignLanguage(true),'BETA'],
    ['♿','OMNI ACCESS',()=>setShowAccessibilityRemote(true),'BETA'],
    ['✨','STREAM FX',()=>setShowStreamFX(true),'BETA'],
    ['⚡','LAG BUSTER',()=>setShowLagBuster(true),'BETA'],
    ['♫','QUANTUM BEAT',()=>setShowQuantumBeat(true),'BETA'],
    ['▣','TRYAMM TV',()=>setShowTryammTv(true),'BETA'],
    ['★','ISAIAH AI TV',()=>setShowOTT(true),'BETA'],
    ['🌟','STAR STUDIO',()=>setShowStarStudio(true),'BETA'],
    ['🎚','ANIYAH 64-TRACK',()=>setShowAniyahStudio(true),'BETA'],
    ['💳','HOLO PLAY CARD',()=>setShowHoloPlayCard(true),'BETA'],
    ['👑','KINGDOM OF YAHISRAEL',()=>{window.location.href='/kingdom-of-yahisrael'},'BETA'],
    ['📖','METAVERSE BIBLE',()=>{window.location.href='/metaverse-bible'},'BETA'],
    ['🌀','CROSSVERSE ECONOMY',()=>setShowCrossVerseEconomy(true),'BETA'],
    ['💿','PRO AUDIO',()=>setShowProAudio(true),'BETA'],
    ['🌐','HOLOVERSE',()=>setShowHoloverse(true),'BETA'],
    ['$','PRICING',()=>setShowPricing(true),'LIVE'],
  ] as const

  return (
    <SwipeNavigator>
      <Suspense fallback={null}>
      <div style={{ width: '100%', minHeight: '100dvh', height: isGameplay ? '100dvh' : 'auto', overflowX: 'hidden', overflowY: isGameplay ? 'hidden' : 'auto', WebkitOverflowScrolling: 'touch', background: '#020212' }}>
        {/* Always accessible above the game and its floating HUDs. Never covers the joystick. */}
        <div aria-label="TRYAMM quick access" style={{position:'fixed',left:'max(8px, env(safe-area-inset-left))',top:'max(8px, env(safe-area-inset-top))',zIndex:2147483640,display:'flex',flexDirection:'column',alignItems:'flex-start',gap:6,maxWidth:'calc(100vw - 16px)'}}>
          <button type="button" aria-expanded={showQuickTools} aria-controls="tryamm-quick-tools" onClick={()=>setShowQuickTools(v=>!v)} style={{minHeight:52,minWidth:124,border:'2px solid #77f4ff',borderRadius:14,background:'#062031',color:'#fff',fontSize:16,fontWeight:900,padding:'10px 14px',touchAction:'manipulation'}}>{showQuickTools?'× CLOSE TOOLS':'☰ LIVE / TOOLS'}</button>
          {showQuickTools&&<div id="tryamm-quick-tools" style={{display:'flex',flexWrap:'wrap',gap:7,maxWidth:'min(94vw,460px)',padding:8,background:'#081520f2',border:'1px solid #77f4ff',borderRadius:14}}>
            <button type="button" onClick={()=>{setShowQuickTools(false);setShowLive(true)}} style={{minHeight:54,padding:'10px 13px',borderRadius:12,background:'#bd2445',border:'2px solid #ffa6b8',color:'#fff',fontSize:15,fontWeight:900}}>● OPEN LIVE</button>
            <button type="button" onClick={()=>{setShowQuickTools(false);setShowVolcanoControls(true)}} style={{minHeight:54,padding:'10px 13px',borderRadius:12,background:'#134a69',color:'#fff'}}>VOLCANO CONTROLS</button>
            <button type="button" onClick={()=>window.location.assign('/live-test.html')} style={{minHeight:54,padding:'10px 13px',borderRadius:12,background:'#134a69',border:'2px solid #8feaff',color:'#fff',fontSize:15,fontWeight:900}}>✓ RUN TEST</button>
            <button type="button" aria-pressed={clearStreetVerseView} onClick={()=>{setClearStreetVerseView(v=>!v);setShowQuickTools(false)}} style={{minHeight:54,padding:'10px 13px',borderRadius:12,background:'#26364c',border:'2px solid #bbdbff',color:'#fff',fontSize:15,fontWeight:900}}>{clearStreetVerseView?'SHOW HUD':'CLEAR GAME VIEW'}</button>
          </div>}
        </div>
        {clearStreetVerseView&&<style>{`[data-streetverse-life-missions], [data-bj-anatomy-controls] { display:none!important; }`}</style>}
        {showVolcanoControls && <section aria-label="Volcano controller center" style={{position:'fixed',inset:0,zIndex:2147483645,overflow:'auto',background:'#101c29'}}><button type="button" onClick={()=>setShowVolcanoControls(false)} style={{minHeight:52,margin:12,padding:'10px 20px'}}>Close controller center</button><GameVerseControllerLauncher /></section>}
        <LivingWorldsBridge />
        {screen === 'intro' && <TryAMMHome />}
        {screen === 'city' && <StreetVerseMobileErrorBoundary name="StreetVerse City"><CityView /></StreetVerseMobileErrorBoundary>}
        {screen === 'sports' && <SportsRealm />}
        {screen === 'marketplace' && <MarketplaceRealm />}
        {screen === 'music' && <MusicRealm />}
        {screen === 'faith' && <FaithRealm />}
        {screen === 'blockchain' && <BlockchainRealm />}
        <NotifToast /><BennieButton /><InstallPrompt />

        {shellAvailable && <>
          <button type="button" aria-label="Open TRYAMM Compliance and AI Law" onClick={() => setShowCompliance(true)} style={{position:'fixed',right:12,top:80,zIndex:9000,background:'#2d2936',color:'#fff',border:'2px solid #ddc581',borderRadius:16,padding:'14px 16px',fontSize:13,fontWeight:900,cursor:'pointer',minHeight:56}}>COMPLIANCE · AI LAW</button>
          <button type="button" aria-label="Open AI Commons one-push check" onClick={() => setShowAICommons(true)} style={{position:'fixed',left:12,top:80,zIndex:9000,background:'#15364e',color:'#fff',border:'2px solid #70d8ff',borderRadius:16,padding:'14px 16px',fontSize:14,fontWeight:900,cursor:'pointer',minHeight:56}}>AI COMMONS · ONE PUSH</button>
          <button type="button" aria-label="Open TryAMM LIVE Center" onClick={() => setShowLive(true)} style={{position:'fixed',left:12,bottom:72,zIndex:9000,background:'linear-gradient(135deg,#ff334e,#8f1744)',color:'#fff',border:'1px solid #ff8fa4aa',borderRadius:999,padding:'10px 14px',fontFamily:'monospace',fontSize:11,fontWeight:900,cursor:'pointer',boxShadow:'0 8px 28px #0008'}}>● LIVE</button>
          <button type="button" aria-label="Open Command Nexus" onClick={() => setShowNexus(v=>!v)} style={{position:'fixed',right:12,bottom:72,zIndex:9000,background:'linear-gradient(135deg,#0d2934,#181326)',color:'#e8b944',border:'1px solid #4fe3ff88',borderRadius:999,padding:'10px 14px',fontFamily:'monospace',fontSize:11,fontWeight:900,cursor:'pointer',boxShadow:'0 8px 28px #0008'}}>✦ COMMAND NEXUS</button>
        </>}

        {showNexus && shellAvailable && <div role="dialog" aria-label="TRYAMM Command Nexus" style={{position:'fixed',right:12,bottom:118,zIndex:10010,width:'min(92vw,440px)',maxHeight:'68vh',overflowY:'auto',background:'linear-gradient(160deg,#09131f,#070710)',border:'1px solid #4fe3ff66',borderRadius:22,boxShadow:'0 24px 80px #000c',padding:14}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,padding:'4px 4px 12px'}}><div><div style={{color:'#4fe3ff',fontSize:10,fontWeight:900,letterSpacing:3}}>TRYAMM</div><div style={{fontSize:18,color:'#fff',fontWeight:950}}>Command Nexus</div></div><button aria-label="Close Command Nexus" onClick={()=>setShowNexus(false)} style={{width:34,height:34,borderRadius:'50%',border:'1px solid #394557',background:'#101522',color:'#fff',cursor:'pointer'}}>×</button></div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>
            {nexusItems.map(([icon,label,action,status])=><button key={label} onClick={()=>{setShowNexus(false);action()}} style={{minHeight:74,textAlign:'left',padding:11,border:'1px solid #1c2c3e',borderRadius:14,background:'#0b111b',color:'#fff',cursor:'pointer'}}><div style={{display:'flex',justifyContent:'space-between',gap:8}}><span style={{fontSize:18}}>{icon}</span><span style={{fontSize:8,color:status==='LIVE'?'#78ffb4':'#e8b944',fontWeight:900}}>{status}</span></div><div style={{fontSize:10,fontWeight:950,marginTop:9,letterSpacing:.5}}>{label}</div></button>)}
          </div>
          <div style={{marginTop:10,fontSize:9,color:'#718096',lineHeight:1.5}}>Advanced systems stay available here without covering the main experience. Readiness labels distinguish live, protected and beta features.</div>
        </div>}

        {showAICommons && <AICommonsOnePush onClose={() => setShowAICommons(false)} onOpenAgent={() => { setShowAICommons(false); setShowHoloGPT(true) }} onStartMission={() => { setShowAICommons(false); setScreen('city') }} onOpenCare={() => {setShowAICommons(false); setShowOmniCare360(true)}} />}
        {showOmniCare360 && <OmniCare360CareAccess onClose={() => setShowOmniCare360(false)} />}
        {showCompliance && <TRYAMMComplianceCenter onClose={() => setShowCompliance(false)} />}
        {showDefenseReadiness && <DefenseContractReadinessCenter onClose={() => setShowDefenseReadiness(false)} />}
        {showFinancialAcademy && <AllAmericanFinancialAcademyHub onClose={() => setShowFinancialAcademy(false)} onOpenUniversity={() => {setShowFinancialAcademy(false);setShowSchoolNetwork(true)}} />}
        {showSoulAscensionStage && <SoulAscensionMobileStage onClose={() => setShowSoulAscensionStage(false)} onOpenStudio={() => {setShowSoulAscensionStage(false);setShowStarStudio(true)}} onOpenLive={() => {setShowSoulAscensionStage(false);setShowLive(true)}} />}
        {showRaymondLaunch && <RaymondJarreauLaunchPreview onClose={() => setShowRaymondLaunch(false)} onOpenShowcase={() => {setShowRaymondLaunch(false);setShowAllAmericanShowcase(true)}} />}
        {showAllAmericanShowcase && <AllAmericanShowcaseHub onClose={() => setShowAllAmericanShowcase(false)} onOpen={target => {
          if(target==='stage'){setShowAllAmericanShowcase(false);setShowSoulAscensionStage(true);return}
          if(target==='raymond'){setShowAllAmericanShowcase(false);setShowRaymondLaunch(true);return}
          setShowAllAmericanShowcase(false)
          if(target==='studio') setShowStarStudio(true)
          if(target==='network') setShowOTT(true)
          if(target==='live') setShowLive(true)
          if(target==='music') setScreen('music')
          if(target==='academy') setShowSchoolNetwork(true)
        }} />}
        {showPricing && <div style={{position:'fixed',inset:0,zIndex:9999,background:'#020212'}}><PricingScreen onClose={() => setShowPricing(false)} /></div>}
        {showHoloverse && <div style={{position:'fixed',inset:0,zIndex:2147483500,background:'#020212'}}><HoloverseHub onClose={() => setShowHoloverse(false)} /></div>}
        {showBennie && <div style={{position:'fixed',inset:0,zIndex:9997,background:'#020212'}}><BennieChat onClose={() => setShowBennie(false)} /></div>}
        {showProAudio && <div style={{position:'fixed',inset:0,zIndex:9996,background:'#03040c'}}><ProAudioSuite onClose={() => setShowProAudio(false)} /></div>}
        {showPoyo && <PoyoAIStudio onClose={() => setShowPoyo(false)} />}
        {showEconomicLoop && <EconomicLoopCenter onClose={() => setShowEconomicLoop(false)} />}
        {showCreatorMoney && <CreatorMoneyCenter onClose={() => setShowCreatorMoney(false)} />}
        {showBusinessIncome && <BusinessIncomeCenter onClose={() => setShowBusinessIncome(false)} />}
        {showContractingCenter && <TRYAMMContractingCenter onClose={() => setShowContractingCenter(false)} />}
        {showOmnichannelCommerce && <AllAmericanOmnichannelCenter onClose={() => setShowOmnichannelCommerce(false)} />}
        {showHoloGallery && <HolographicGalleryCenter onClose={() => setShowHoloGallery(false)} />}
        {showHoloFridge && <HoloFridge initialOpen onClose={() => setShowHoloFridge(false)} />}
        {showHoloLab && <HoloLabGateway onClose={() => setShowHoloLab(false)} />}
        {showLogisticsFreight && <LogisticsFreightCommandCenter onClose={() => setShowLogisticsFreight(false)} />}
        {showElSaturnRevenue && <ElSaturnBusinessRevenueCenter onClose={() => setShowElSaturnRevenue(false)} />}
        {showQuantumZoom && <QuantumZoomViewer onClose={() => setShowQuantumZoom(false)} />}
        {showNextDevelopment && <NextDevelopmentTargetCenter onClose={() => setShowNextDevelopment(false)} />}
        {showQuantumTag && <QuantumTagArena onClose={() => setShowQuantumTag(false)} />}
        {showOmniverse && <OmniverseCommandCenter onClose={() => setShowOmniverse(false)} />}
        {showPropertyVerse && <PropertyVerseCenter onClose={() => setShowPropertyVerse(false)} />}
        {showHoloStyle && <div style={{position:'fixed',inset:0,zIndex:10030,background:'#02020a'}}><HoloStyleCenter onClose={() => setShowHoloStyle(false)} /></div>}
        {showStaysAgencyFamily && <StaysAgencyFamilyHub initialTab={staysAgencyFamilyInitialTab} onClose={() => setShowStaysAgencyFamily(false)} />}
        {showSparrowMap && <SparrowMapCenter onClose={() => setShowSparrowMap(false)} />}
        {showHoloCore && <HoloCoreCenter onClose={() => setShowHoloCore(false)} />}
        {showHoloServices && <HoloServicesHub onClose={() => setShowHoloServices(false)} />}
        {showOmniWear && <OmniWearCenter onClose={() => setShowOmniWear(false)} />}
        {showConnect && <TryAMMConnectCenter onClose={() => setShowConnect(false)} />}
        {showCafe && <AICafeRestaurant onClose={() => setShowCafe(false)} />}
        {showSchoolNetwork && <SchoolNetworkPortal onClose={() => setShowSchoolNetwork(false)} />}
        {showAdvanced && <AdvancedWorldSystems onClose={() => setShowAdvanced(false)} />}
        <StreetVerseCommonsNpcFactory />
        {showFaithBible && <FaithVerseBibleHub onClose={() => {setShowFaithBible(false);if(['/metaverse-bible','/ethiopian-bible','/faithverse','/faithverse-study'].includes(window.location.pathname)){window.history.replaceState({},'', '/')}}} onOpenFaith={() => {setShowFaithBible(false);setScreen('faith')}} onOpenPress={() => {setShowFaithBible(false);setShowPress(true)}} />}
        {showPress && <KingdomsPressOperations onClose={() => setShowPress(false)} />}
        {showImmersive && <ImmersiveWorldViewport onClose={() => setShowImmersive(false)} />}
        {showFamilyLegacy && <FamilyLegacyHub onClose={() => setShowFamilyLegacy(false)} />}
        {showQuantumEngine && <QuantumEngineCenter onClose={() => setShowQuantumEngine(false)} />}
        {showSecurity && <SecurityCenter onClose={() => setShowSecurity(false)} />}
        {showSignLanguage && <div style={{position:'fixed',inset:0,zIndex:10000,background:'#050816'}}><SignLanguageHub onClose={() => setShowSignLanguage(false)} /></div>}
        {showAccessibilityRemote && <AccessibilityRemoteHub onClose={() => setShowAccessibilityRemote(false)} />}
        {showLive && <div style={{position:'fixed',inset:0,zIndex:10020,background:'#030611'}}><LiveCenter onClose={() => setShowLive(false)} /></div>}
        {showStreamFX && <StreamStudioFX onClose={() => setShowStreamFX(false)} />}
        {showLagBuster && <QuantumLagBuster onClose={() => setShowLagBuster(false)} />}
        {showQuantumBeat && <QuantumBeatCenter onClose={() => setShowQuantumBeat(false)} />}
        {showOTT && <OTTIsaiahTV onClose={() => setShowOTT(false)} />}
        {showStarStudio && <StarStudioCenter onClose={() => setShowStarStudio(false)} />}
        {showAniyahStudio && <div style={{position:'fixed',inset:0,zIndex:12050,background:'#05060d'}}><Aniyah64TrackStudio onClose={() => setShowAniyahStudio(false)} /></div>}
        {showHoloPlayCard && <HoloPlayCard onClose={() => setShowHoloPlayCard(false)} />}
        {showCrossVerseEconomy && <CrossVerseCreatorEconomyCenter onClose={() => setShowCrossVerseEconomy(false)} />}
        {showTryammTv && <TryammTvHome onClose={() => setShowTryammTv(false)} />}
        {showHoloGPT && <HoloGPTAssistant showLauncher={false} openOnMount />}
        {showBJViewer && <BJStubbsV7Viewer onClose={() => {setShowBJViewer(false); if(window.location.pathname.startsWith('/bj-')) window.location.href='/streetverse'}} />}

        {showSwipeTip && signedIn && <SwipeTutorial onDismiss={() => {setShowSwipeTip(false);localStorage.setItem('amm_swiped','1')}} />}
      </div>
      </Suspense>
    </SwipeNavigator>
  )
}
