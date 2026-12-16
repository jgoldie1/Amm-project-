import fs from 'node:fs'

const playable=fs.readFileSync(new URL('../src/components/StreetVersePlayableWorld.tsx',import.meta.url),'utf8')
const geo=fs.readFileSync(new URL('../src/components/StreetVerseGeoSpawnBridge.tsx',import.meta.url),'utf8')
const overlays=fs.readFileSync(new URL('../src/components/StreetVerseFullWorldOverlays.tsx',import.meta.url),'utf8')
const world=fs.readFileSync(new URL('../src/components/StreetVerseMobileWorld.tsx',import.meta.url),'utf8')
const main=fs.readFileSync(new URL('../src/main.tsx',import.meta.url),'utf8')
const bible=fs.readFileSync(new URL('../src/components/EthiopianBibleMetaverse.tsx',import.meta.url),'utf8')
const reader=fs.readFileSync(new URL('../src/components/FaithScriptureReader.tsx',import.meta.url),'utf8')

const must=(ok,msg)=>{if(!ok)throw new Error('STREETVERSE IPHONE PLAYER JOURNEY CONTRACT FAIL: '+msg)}

must(
 (playable.includes("if(mobile)return")&&playable.includes('<StreetVerseMobileWorld onClose={onClose}/>'))||
 (main.includes("const StreetVerseMobileWorldCore=lazy(()=>import('./components/StreetVerseMobileWorld'))")&&
  main.includes("const isStreetVerseCore=isStreetVerse&&!isStreetVerseSafe&&(streetVerseParams.get('core')==='1'||(streetVerseParams.get('full')!=='1'&&streetVerseLowMemoryDevice))")&&
  main.includes('<StreetVerseMobileWorldCore onClose={()=>{window.location.href=\'/\'}}/>')),
 'real mobile route must mount the compact authoritative mobile world'
)
must(geo.includes("mobile?<><StreetVerseReelEventBridge/><StreetVerseActionCarousel/><StreetVerseCreatorEarnDock/></>"),'full mobile route must keep the compact bridge-control stack')
const mobileOverlayStart=overlays.indexOf('if(mobile)return <>')
const desktopOverlayStart=overlays.indexOf('\n  return <>',mobileOverlayStart)
must(mobileOverlayStart>=0&&desktopOverlayStart>mobileOverlayStart,'full overlay layer must provide a dedicated mobile branch')
const mobileOverlay=overlays.slice(mobileOverlayStart,desktopOverlayStart)
must(mobileOverlay.includes('<StreetVerseWhoOnlineRail/>'),'compact mobile overlay must keep real online discovery')
must(mobileOverlay.includes('<HoloMobilityLauncher launcher={false}/>'),'compact mobile overlay must keep the hidden mobility engine')
must(mobileOverlay.includes('<StreetVerseGamepadBridge/>'),'compact mobile overlay must keep gamepad input')
must(!mobileOverlay.includes('<StreetVerseNextLevelHUD'),'compact mobile overlay must not mount the desktop HUD')
must(!mobileOverlay.includes('<StreetVerseDriveMission/>'),'compact mobile overlay must not mount desktop drive missions')
must(!mobileOverlay.includes('<StreetVerseRaceMissionGiver/>'),'compact mobile overlay must not mount desktop race mission HUD')
must(!geo.includes("{mobile?<><StreetVerseMobileProofDock"),'legacy proof dock must not mount on full mobile gameplay')
must(world.includes('aria-label="StreetVerse analog joystick"'),'authoritative mobile world must own the single visible movement joystick')
must(world.includes('aria-label="Open StreetVerse quick menu"'),'compact mobile quick menu missing')
must(world.includes("target==='left-hand'||target==='right-hand'"),'one-hand side selection must remain available in compact menu')
must(world.includes("tryamm:streetverse-control-mode"),'one-hand control-mode event missing')
must(world.includes("oneHandCruise=false"),'mobile renderer cruise state missing')
must(world.includes("oneHandCruise&&Math.abs(analogThrottle)<.05?.58"),'vehicle throttle must honor one-hand cruise with controlled steering speed')
must(world.includes("vehicleControlPass:'stable-analog-v3'"),'stable analog driving certification missing')
must(world.includes("tryamm:streetverse-cruise-state"),'vehicle exit must report cruise cancellation')

must(world.includes("tryamm:streetverse-first-journey-start"),'mobile world must listen for first-journey start')
must(world.includes("label:'REPAIR CAR'"),'first mission guide must point to repair car')
must(world.includes("label:'ENTER REPAIRED CAR'"),'mission guide must advance to vehicle entry')
must(world.includes("'DRIVE TO ROOSEVELT'")&&world.includes("'EXIT AT ROOSEVELT'"),'mission guide must require real Circle Park to Roosevelt driving before exit')
must(world.includes("'TALK TO ROOSEVELT GUIDE'")&&world.includes("'COMPLETE FIRST RIDE'"),'mission guide must advance through Roosevelt NPC interaction to completion')
must(world.includes("GUIDE CHECK-IN COMPLETE"),'NPC interaction must visibly unlock mission completion')
must(world.includes('TAP TO START / FOCUS'),'mission marker must be tappable to start/focus the mission')
must(world.includes("tryamm:streetverse-first-journey-ready-to-complete"),'guide interaction must unlock mission completion')

for(const asset of ['mobile-native-building-west-spawn','mobile-native-building-east-spawn','mobile-native-bench-west','mobile-native-trash-can','mobile-native-recycling-bin','mobile-parked-car-a'])must(world.includes(asset),'native visual-density placement missing '+asset)

must(main.includes("'/faithverse'")&&main.includes('<EthiopianBibleMetaverse />'),'FaithVerse route must render Ethiopian Bible Metaverse')
must(bible.includes('<FaithScriptureReader />'),'Bible Metaverse must mount scripture reader')
must(reader.includes('id="reader"'),'scripture reader deep-link anchor missing')
must(reader.includes('bible-api.com'),'working online KJV reader provider missing')
must(reader.includes('READ ALOUD'),'accessible scripture read-aloud missing')

console.log('STREETVERSE IPHONE PLAYER JOURNEY CONTRACT PASS: compact mobile world → mission → repair → drive → NPC → reward/Reel/Faith without duplicate shell overlays')

must(world.includes("interact:true,source:'mobile-context-button'")&&world.includes('if(d.interact)activateCurrentInteraction()'),'touch context must use same authoritative interaction as keyboard')

must(world.includes('if(!firstJourneyReady||!firstJourneyReadyRef.current)return;firstJourneyReadyRef.current=false;setFirstJourneyReady(false);'),'first ride completion must consume readiness synchronously before dispatching rewards')

const {readPlayerCheckpoint,writePlayerCheckpoint,GOOGOLPLEX_PLAYER_KEY}=await import('../src/runtime/GoogolplexPlayerMemory.mjs')
const memory=new Map(),storage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}
must(readPlayerCheckpoint(storage)===null,'empty memory must be safe')
must(writePlayerCheckpoint(storage,12,34),'checkpoint write failed')
must(readPlayerCheckpoint(storage)?.x===12&&readPlayerCheckpoint(storage)?.z===34,'checkpoint restore failed')
must(!writePlayerCheckpoint(storage,NaN,34),'invalid coordinate accepted')
memory.set(GOOGOLPLEX_PLAYER_KEY,'{');must(readPlayerCheckpoint(storage)===null,'corrupt memory must be safe')
must(world.includes('writePlayerCheckpoint(localStorage,x,z)')&&world.includes('readPlayerCheckpoint(localStorage)'),'world must connect Googolplex player memory')
