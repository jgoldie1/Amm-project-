import {checkPrintProvider} from '../api/_lib/print-provider-health.js'
import {canAcceptLocationEvent,isInsideCircularGeofence,evaluateGeofenceTransition,VEHICLE_TELEMATICS_RELEASE_GATES} from '../src/mobility/vehicleTelematics.ts'
import {PHYSICAL_PROVIDER_LINKS,PHYSICAL_PRODUCT_LINES,PHYSICAL_RELEASE_POLICY,TRACKING_SCOPES,publicProductLink,assessPhysicalRelease} from '../src/data/QuantumPhysicalCommerce.ts'
import {CARD_CATALOG,STARTER_DECK_IDS,getCard} from '../src/game/cards/CardCatalog.ts'
import {BIBLE_CHAPTER_STUDIES,getChapterStudy,startChapterStudy,moveChapterStudy,nearbyChapterStation,inspectChapterStation} from '../src/data/BibleChapterStudies.ts'
import {GENESIS_STUDY_SCENE,startGenesisStudy,moveGenesisStudy,nearbyGenesisStation,inspectGenesisStation} from '../src/data/GenesisStudyScene.ts'
import {createBookProductionPlan,BOOK_OFFER_POLICY} from '../src/data/ImmersiveBookProduction.ts'
import {validateConnectedKJV} from '../src/data/ScriptureSourceBoundary.ts'
import {compileBookScene,IMMERSIVE_BOOK_FORMATS,IMMERSIVE_BOOK_GATES,assessBookRelease} from '../src/data/ImmersiveBookCompiler.ts'
import {createChronoState,transitionChrono,recoverChronoState,ORIGINAL_CHRONO_EXPERIENCES,TIME_TRAVEL_BIBLE} from '../src/data/ChronoTimelineEngine.ts'
import {QUANTUM_DISTRIBUTION_CHANNELS,NUMERICA_COMMUNITY_OPPORTUNITIES,DISTRIBUTION_POLICY,assessDistribution} from '../src/data/QuantumExperienceDistribution.ts'
import {CHRONO_ERAS,CHRONO_REVENUE_CATALOG,CHRONO_COMMERCE_POLICY,makeChronoRequest} from '../src/data/ChronoExperienceCatalog.ts'
import {STREETVERSE_QUALITY_TARGET,assessStreetVerseQuality,assertGeometryProofQuality,GEOMETRY_PROOF_QUALITY} from '../src/data/StreetVerseQualityTarget.ts'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {planPreview,buildPreview} from '../scripts/global-builder-preview.mjs'
import {STREETVERSE_GLOBAL_CITIES} from '../src/data/StreetVerseGlobalRegistry.ts'
test('every registered city supports a deterministic bounded synthetic plan',()=>{
 for(const city of STREETVERSE_GLOBAL_CITIES){
  const a=planPreview(city.id)
  assert.deepEqual(a,planPreview(city.id))
  assert.equal(a.buildings.length,16)
  assert.equal(a.productionCertified,false)
  assert.equal(a.publishAuthority,false)
  assert.equal(a.realWorldReconstruction,false)
  for(const b of a.buildings){
   assert.ok(Math.abs(b.position[0])-b.size[0]/2>6)
   assert.ok(Math.abs(b.position[2])-b.size[2]/2>6)
   assert.ok(b.size.every(n=>n>0&&Number.isFinite(n)))
  }
 }
})
test('reject unknown and path traversal city ids',()=>{
 for(const id of ['unknown','../chicago','chicago/../../x'])assert.throws(()=>planPreview(id),/Unknown registered city/)
})
test('generated GLB includes real mesh data and matching digest',async()=>{
 for(const id of ['chicago','tampa','detroit','cleburne']){
  const a=await buildPreview(id),b=await buildPreview(id)
  assert.equal(a.manifest.geometry.sha256,createHash('sha256').update(a.bytes).digest('hex'))
  assert.deepEqual(a.bytes,b.bytes)
  assert.equal(a.bytes.readUInt32LE(8),a.bytes.length)
  const length=a.bytes.readUInt32LE(12)
  assert.equal(a.bytes.toString('ascii',16,20),'JSON')
  const gltf=JSON.parse(a.bytes.toString('utf8',20,20+length))
  assert.equal(gltf.meshes.length,19)
  assert.ok(gltf.accessors.length>0&&gltf.buffers[0].byteLength>0)
  assert.equal(gltf.scenes[0].extras.productionCertified,false)
 }
})

test('geometry evidence never qualifies as a release or gives publication authority',()=>{
 const result=assessStreetVerseQuality(['collision-and-navigation'])
 assert.equal(result.evidenceCoverageComplete,false)
 assert.ok(result.missing.includes('founder-visual-review'))
 assert.ok(result.missing.includes('character-rig-and-animation'))
 assert.equal(result.productionCertified,false)
 const full=assessStreetVerseQuality(STREETVERSE_QUALITY_TARGET.requiredReleaseEvidence)
 assert.equal(full.evidenceCoverageComplete,true)
 assert.equal(full.productionCertified,false)
 assert.equal(full.publishAuthority,false)
})

test('reject false immersive-action and AAA certification claims in geometry manifests',()=>{
 const q=planPreview('chicago').quality
 assert.deepEqual(assertGeometryProofQuality(q),GEOMETRY_PROOF_QUALITY)
 for(const invalid of [undefined,{...q,achievedTier:'release-candidate'},{...q,immersiveActionVerified:true},{...q,comparableAAAQualityVerified:true},{...q,productionCertified:true},{...q,publishAuthority:true}])assert.throws(()=>assertGeometryProofQuality(invalid),/quality classification/)
 const coverage=assessStreetVerseQuality(['collision-and-navigation'])
 assert.ok(coverage.missing.includes('immersive-action-playtest'))
 assert.ok(coverage.missing.includes('comparative-quality-review'))
})

test('Chrono timeline preserves unique destinations and simulation boundaries',()=>{
 assert.equal(CHRONO_ERAS.length,18)
 assert.equal(new Set(CHRONO_ERAS.map(e=>e.id)).size,CHRONO_ERAS.length)
 for(const e of CHRONO_ERAS){
  const request=makeChronoRequest(e.id)
  assert.equal(request.mode,e.mode)
  assert.equal(request.autoPreview,true)
  assert.ok(request.objective.length>0)
 }
 assert.equal(makeChronoRequest('future-2050').mode,'SIMULATION')
 assert.equal(makeChronoRequest('future-2050').evidenceLevel,'hypothetical scenario')
 assert.throws(()=>makeChronoRequest('../unknown'),/Unknown timeline era/)
})
test('Chrono revenue catalog is proposal-only and grants no paid entitlement',()=>{
 assert.equal(CHRONO_COMMERCE_POLICY.checkoutEnabled,false)
 assert.equal(CHRONO_COMMERCE_POLICY.requireVerifiedPayment,true)
 assert.equal(CHRONO_COMMERCE_POLICY.entitlementAuthority,'server')
 assert.equal(CHRONO_COMMERCE_POLICY.noAutomaticCharges,true)
 for(const offer of CHRONO_REVENUE_CATALOG)assert.ok(offer.suggestedPriceCents===null||Number.isSafeInteger(offer.suggestedPriceCents)&&offer.suggestedPriceCents>=0)
})

test('multi-store roadmap cannot publish or charge even when all client evidence is present',()=>{
 assert.equal(QUANTUM_DISTRIBUTION_CHANNELS.length,11)
 for(const c of QUANTUM_DISTRIBUTION_CHANNELS){
  assert.equal(assessDistribution(c.id,[]).evidenceCoverageComplete,false)
  const result=assessDistribution(c.id,c.gates)
  assert.equal(result.evidenceCoverageComplete,true)
  assert.equal(result.approved,false)
  assert.equal(result.publishAuthority,false)
  assert.equal(result.canCharge,false)
 }
 assert.equal(DISTRIBUTION_POLICY.automaticPurchase,false)
 assert.equal(DISTRIBUTION_POLICY.privateCoreExcluded,true)
 assert.equal(DISTRIBUTION_POLICY.storeSpecificBilling,true)
 assert.equal(NUMERICA_COMMUNITY_OPPORTUNITIES.length,6)
 assert.throws(()=>assessDistribution('unknown',[]),/Unknown distribution channel/)
})

test('time travel requires an origin return and prevents historical mutation',()=>{
 const initial=createChronoState(),visit=transitionChrono(initial,{type:'travel',eraId:'jurassic',mode:'explore'})
 assert.equal(initial.active,null)
 assert.equal(visit.active.timeline,'reference-jurassic')
 assert.throws(()=>transitionChrono(visit,{type:'alter',description:'Rewrite history'}),/cannot be altered/)
 assert.throws(()=>transitionChrono(visit,{type:'travel',eraId:'present',mode:'explore'}),/Return to the origin/)
 assert.equal(transitionChrono(visit,{type:'return'}).active,null)
 assert.throws(()=>transitionChrono(initial,{type:'travel',eraId:'unknown',mode:'explore'}),/Invalid time destination/)
})
test('fictional branches are isolated, discoveries deduplicate, no money authority',()=>{
 let s=transitionChrono(createChronoState(),{type:'travel',eraId:'future-2050',mode:'construct'})
 s=transitionChrono(s,{type:'alter',description:'Build a fictional city'})
 assert.equal(s.branches[0].notes.length,1)
 s=transitionChrono(s,{type:'discover',discoveryId:'intro'})
 s=transitionChrono(s,{type:'discover',discoveryId:'intro'})
 assert.equal(s.discoveries.length,1)
 s=transitionChrono(transitionChrono(s,{type:'return'}),{type:'travel',eraId:'future-2050',mode:'construct'})
 assert.notEqual(s.branches[0].id,s.branches[1].id)
 assert.equal(s.branches[1].notes.length,0)
 assert.equal(s.canCharge,false)
 assert.throws(()=>transitionChrono(s,{type:'mint',amount:100}),/Unsupported timeline action/)
})
test('recovery ignores forged authority, invalid discoveries and active visits',()=>{
 const s=recoverChronoState({version:1,canCharge:true,publishAuthority:true,active:{eraId:'jurassic'},discoveries:['jurassic:intro','jurassic:intro','fake:intro','jurassic:invalid/']})
 assert.deepEqual(s.discoveries,['jurassic:intro'])
 assert.equal(s.active,null)
 assert.equal(s.canCharge,false)
 assert.equal(s.publishAuthority,false)
 assert.equal(TIME_TRAVEL_BIBLE.length,12)
 for(const e of ORIGINAL_CHRONO_EXPERIENCES)assert.ok(CHRONO_ERAS.some(x=>x.id===e.eraId))
})

test('book scene compiler preserves scripture and fiction boundaries',()=>{
 const base={title:'Reader study',chapter:'Chapter 1',sceneBrief:'Explore the setting'}
 assert.throws(()=>compileBookScene({...base,kind:'scripture-study'}),/source reference/)
 const scripture=compileBookScene({...base,kind:'scripture-study',sourceReference:'Genesis 1 — edition review pending'})
 assert.equal(scripture.request.mode,'RECONSTRUCTION')
 assert.match(scripture.truthLabel,/NOT SCRIPTURE TEXT/)
 assert.match(scripture.request.objective,/Unverified source reference/)
 assert.equal(scripture.sourceVerified,false)
 assert.equal(compileBookScene({...base,kind:'original-fiction'}).request.mode,'ADVENTURE')
 assert.equal(IMMERSIVE_BOOK_FORMATS.length,9)
})
test('book release evidence never authorizes publication or charges in preview',()=>{
 const result=assessBookRelease(IMMERSIVE_BOOK_GATES)
 assert.equal(result.evidenceCoverageComplete,true)
 assert.equal(result.publishAuthority,false)
 assert.equal(result.canCharge,false)
 assert.equal(result.rightsVerified,false)
})

test('AI book production plan has a valid dependency graph and cannot autonomously publish or charge',()=>{
 const p=createBookProductionPlan({title:'Study edition',chapter:'Genesis 1',kind:'scripture-study',sceneBrief:'Explore the setting',sourceReference:'KJV Genesis 1'})
 const seen=new Set()
 for(const j of p.jobs){assert.ok(j.dependsOn.every(d=>seen.has(d)));seen.add(j.id);assert.equal(j.executed,false);assert.equal(j.humanReview,true)}
 assert.match(p.prompt,/Do not invent or rewrite Scripture/)
 assert.equal(p.aiExecuted,false)
 assert.equal(p.canCharge,false)
 assert.equal(p.autoPublish,false)
 assert.equal(BOOK_OFFER_POLICY.checkoutEnabled,false)
})
test('connected KJV boundary rejects wrong editions, chapters and reordered or blank verses',()=>{
 const v={book_name:'Genesis',chapter:1,verse:1,text:'  Exact provider text.\n'}
 const raw={translation_id:'kjv',verses:[v]}
 assert.equal(validateConnectedKJV(raw,'Genesis',1).verses[0].text,v.text)
 for(const bad of [{...raw,translation_id:'web'},{...raw,verses:[{...v,chapter:2}]},{...raw,verses:[{...v,book_name:'Exodus'}]},{...raw,verses:[{...v,verse:2}]},{...raw,verses:[{...v,text:' '}]}])assert.throws(()=>validateConnectedKJV(bad,'Genesis',1))
})

test('Genesis study walk completes three unique stations with bounded movement and no economic authority',()=>{
 let s=startGenesisStudy()
 assert.throws(()=>inspectGenesisStation(s),/Walk to a study station/)
 assert.equal(moveGenesisStudy(s,-1).z,0)
 for(let i=0;i<9;i++){
  s=moveGenesisStudy(s,1)
  if(nearbyGenesisStation(s)){s=inspectGenesisStation(s);s=inspectGenesisStation(s)}
 }
 assert.deepEqual(s.visited,['light','land-water','living-world'])
 assert.equal(moveGenesisStudy(s,1).z,-18)
 assert.equal(GENESIS_STUDY_SCENE.productionCertified,false)
 assert.equal(GENESIS_STUDY_SCENE.canCharge,false)
})

test('nine additional chapter studies have unique destinations, isolated progress and safe movement',()=>{
 assert.equal(BIBLE_CHAPTER_STUDIES.length,9)
 assert.equal(new Set(BIBLE_CHAPTER_STUDIES.map(c=>c.id)).size,9)
 for(const c of BIBLE_CHAPTER_STUDIES){
  const plan=getChapterStudy(c.id)
  assert.equal(plan.stations.length,3)
  assert.equal(plan.productionCertified,false)
  assert.equal(plan.canCharge,false)
  let s=startChapterStudy(c.id)
  assert.throws(()=>inspectChapterStation(s),/Walk to a study station/)
  for(let i=0;i<9;i++){
   s=moveChapterStudy(s,1)
   if(nearbyChapterStation(s)){s=inspectChapterStation(s);s=inspectChapterStation(s)}
  }
  assert.deepEqual(s.visited,plan.stations.map(x=>x.id))
  assert.equal(moveChapterStudy(s,1).z,-18)
  assert.deepEqual(startChapterStudy(c.id).visited,[])
 }
 assert.throws(()=>startChapterStudy('unknown'),/Unknown chapter study/)
})

test('Super VQuantum recovered geofence rejects stale, revoked, mismatched or unauthorized events',()=>{
 const now='2026-12-08T18:00:00Z',consent={vehicleId:'test-car',ownerUserId:'test-owner',enabled:true,allowedPurposes:['PICKUP_RETURN'],consentedAt:'2026-12-08T17:55:00Z'}
 const current={vehicleId:'test-car',occurredAt:'2026-12-08T17:59:59Z',latitude:41,longitude:-87,accuracyMeters:5,source:'AUTHORIZED_DEVICE',purpose:'PICKUP_RETURN'}
 const previous={...current,occurredAt:'2026-12-08T17:59:00Z',latitude:41.01}
 const fence={id:'test-fence',vehicleId:'test-car',kind:'PICKUP',centerLatitude:41,centerLongitude:-87,radiusMeters:100,enabled:true}
 assert.equal(canAcceptLocationEvent({consent,event:current,now}),true)
 for(const event of [{...current,vehicleId:'other'},{...current,occurredAt:'2026-12-08T17:00:00Z'},{...current,source:'CLIENT'},{...current,latitude:91},{...current,accuracyMeters:-1}])assert.equal(canAcceptLocationEvent({consent,event,now}),false)
 assert.equal(canAcceptLocationEvent({consent:{...consent,revokedAt:now},event:current,now}),false)
 assert.equal(isInsideCircularGeofence(current,fence),true)
 const e=evaluateGeofenceTransition({consent,previous,current,fence,now})
 assert.equal(e.direction,'ENTER')
 assert.equal(e.authoritative,false)
 assert.equal(e.automaticPenalty,false)
 assert.equal(evaluateGeofenceTransition({consent,previous,current:{...current,accuracyMeters:150},fence,now}),null)
 assert.equal(evaluateGeofenceTransition({consent,previous,current,fence:{...fence,vehicleId:'other'},now}),null)
 assert.equal(VEHICLE_TELEMATICS_RELEASE_GATES.liveTrackingEnabledByDefault,false)
})
test('Super VQuantum card catalog and store product links preserve original IDs and no payment authority',()=>{
 assert.equal(new Set(CARD_CATALOG.map(c=>c.id)).size,CARD_CATALOG.length)
 assert.equal(STARTER_DECK_IDS.length,20)
 assert.ok(STARTER_DECK_IDS.every(id=>getCard(id)))
 for(const p of PHYSICAL_PRODUCT_LINES)assert.ok(publicProductLink(p.id).startsWith('https://tryamm.online/'))
 assert.throws(()=>publicProductLink('https://evil.example'),/Unknown product/)
 for(const s of TRACKING_SCOPES){const r=assessPhysicalRelease(s,[]);assert.equal(r.liveTracking,false);assert.equal(r.liveOrders,false);assert.equal(r.missing.length,6)}
 assert.equal(PHYSICAL_RELEASE_POLICY.qrGrantsEntitlement,false)
 assert.equal(PHYSICAL_RELEASE_POLICY.qrGrantsLocationAccess,false)
 assert.ok(PHYSICAL_PROVIDER_LINKS.every(p=>p.url.startsWith('https://')))
})

test('Print provider probes are read-only, redact account details and fail closed',async()=>{
 let calls=0
 const fetcher=async(url,opts)=>{
  calls++
  assert.equal(opts.method,'GET')
  assert.equal(opts.redirect,'error')
  assert.equal(url,'https://api.printful.com/store')
  assert.equal(opts.headers.Authorization,'Bearer synthetic-token')
  return new Response(JSON.stringify({code:200,result:{privateAccountData:'not-for-output'}}))
 }
 const missing=await checkPrintProvider('bookvault',{env:{},fetcher})
 assert.equal(missing.status,'credential-required')
 assert.equal(calls,0)
 const result=await checkPrintProvider('printful',{env:{PRINTFUL_API_TOKEN:'synthetic-token'},fetcher})
 assert.equal(result.authenticated,true)
 assert.equal(result.liveFulfillment,false)
 assert.equal(JSON.stringify(result).includes('privateAccountData'),false)
 const denied=await checkPrintProvider('bookvault',{env:{BOOKVAULT_API_KEY:'synthetic-key'},fetcher:async(url,opts)=>{
  assert.equal(url,'https://api.bookvault.app/v4/account')
  assert.equal(opts.headers['x-bookvault-api-key'],'synthetic-key')
  return new Response(null,{status:403})
 }})
 assert.equal(denied.status,'insufficient-scope')
 assert.equal(denied.authenticated,false)
})

import {geographicFootprintPlan} from '../scripts/geographic-footprint-plan.mjs'
test('geographic footprints preserve metric geometry and label uncertain heights',()=>{
 const origin=[-87.65,41.87],ring=[origin,[-87.6499,41.87],[-87.6499,41.8701],[-87.65,41.8701],origin];
 const f={type:'Feature',id:'sample',geometry:{type:'Polygon',coordinates:[ring]},properties:{}};
 const collection={type:'FeatureCollection',features:[f]};
 const opts={origin,source:'synthetic test fixture',acquiredOn:'2026-12-11'};
 const plan=geographicFootprintPlan(collection,opts);
 assert.equal(plan.buildings[0].heightStatus,'estimated');
 assert.ok(plan.buildings[0].polygons[0][0][1][0]>8);
 assert.ok(plan.buildings[0].polygons[0][0][2][1]<-11);
 assert.equal(plan.exactDigitalTwin,false);
 assert.equal(plan.publishAuthority,false);
 assert.throws(()=>geographicFootprintPlan(collection,{...opts,maxRadius:1}),/outside local bounds/);
 assert.throws(()=>geographicFootprintPlan({...collection,features:[f,f]},opts),/Duplicate/);
 assert.throws(()=>geographicFootprintPlan(collection,{...opts,source:''}),/Source/);
})

import {buildGeoCloneGLB} from '../scripts/geoclone-glb.mjs'
test('GeoClone generates binary polygon geometry with integrity evidence and no release authority',async()=>{
 const ring=[[0,0],[10,0],[10,10],[0,10],[0,0]];
 const hole=[[2,2],[2,4],[4,4],[4,2],[2,2]];
 const plan={schema:'tryamm.geographic-footprint-plan.v1',source:'synthetic fixture',acquiredOn:'2026-12-11',origin:[-87.65,41.87],productionCertified:false,publishAuthority:false,exactDigitalTwin:false,buildings:[{id:'a',heightMeters:8,heightStatus:'estimated',polygons:[[ring,hole]]}]};
 const {bytes,manifest}=await buildGeoCloneGLB(plan);
 assert.equal(bytes.toString('ascii',0,4),'glTF');
 assert.equal(bytes.readUInt32LE(8),bytes.length);
 assert.equal(manifest.geometry.sha256,createHash('sha256').update(bytes).digest('hex'));
 assert.equal(manifest.geometry.meshCount,1);
 assert.equal(manifest.walkabilityVerified,false);
 assert.equal(manifest.publishAuthority,false);
 const json=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
 assert.equal(json.meshes.length,1);
 assert.ok(json.accessors.length>0);
 await assert.rejects(buildGeoCloneGLB({...plan,publishAuthority:true}),/Invalid geographic/);
})

import {createQuantumGamePlan,QUANTUM_GAME_PROFILES} from '../src/data/QuantumGameCreationEngine.ts'
test('universal game creation plans preserve dependencies and independent release gates',()=>{
 for(const profile of Object.keys(QUANTUM_GAME_PROFILES)){
  const plan=createQuantumGamePlan({id:'test-'+profile,profile,worldKind:'fictional'})
  const seen=new Set()
  for(const m of plan.modules){assert.ok(m.dependencies.every(d=>seen.has(d)));assert.ok(!seen.has(m.id));seen.add(m.id);assert.equal(m.status,'integration-required')}
  assert.ok(seen.has('accessibility')&&seen.has('assurance'))
  assert.equal(plan.publishAuthority,false);assert.equal(plan.canCharge,false)
 }
 const plan=createQuantumGamePlan({id:'custom-world',profile:'sandbox',worldKind:'geographic',modules:['cinema','holographic']})
 assert.ok(plan.modules.some(m=>m.id==='cinema'))
 assert.equal(plan.assetPolicy,'source-and-license-review-required')
 assert.throws(()=>createQuantumGamePlan({id:'../bad',profile:'sandbox',worldKind:'fictional'}),/Invalid game ID/)
 assert.throws(()=>createQuantumGamePlan({id:'game',profile:'sandbox',worldKind:'fictional',modules:['unknown']}),/Unknown game module/)
})

import {registerQuantumAssets,verifyQuantumAssetBytes} from '../src/data/QuantumSharedAssetLibrary.ts'
test('shared game assets require scoped rights and exact byte integrity',async()=>{
 const data=new Uint8Array([1,2,3]);
 const asset={id:'demo-building',version:'1.0.0',kind:'glb',sha256:createHash('sha256').update(data).digest('hex'),bytes:3,source:'synthetic fixture',license:'original test fixture',rights:'approved',games:['streetverse','campus']};
 const catalog=registerQuantumAssets([asset]);
 assert.equal(catalog.resolve(asset.id,asset.version,'campus').sha256,asset.sha256);
 assert.throws(()=>catalog.resolve(asset.id,asset.version,'racing'),/unavailable/);
 assert.throws(()=>registerQuantumAssets([{...asset,rights:'pending'}]).resolve(asset.id,asset.version,'campus'),/rights review/);
 assert.throws(()=>registerQuantumAssets([asset,asset]),/Duplicate/);
 assert.equal(await verifyQuantumAssetBytes(asset,data.buffer),true);
 await assert.rejects(verifyQuantumAssetBytes(asset,new Uint8Array([3,2,1]).buffer),/digest mismatch/);
 assert.equal(catalog.publishAuthority,false);
})

import {createQuantumGameBuildManifest} from '../src/data/QuantumGameBuildManifest.ts'
test('portable build manifests pin assets, enforce game scope and distinguish planning from compilation',()=>{
 const a={id:'shared-city',version:'1.0.0',kind:'glb',sha256:'a'.repeat(64),bytes:120,source:'fixture',license:'original fixture',rights:'approved',games:['streetverse','campus']};
 const input={id:'streetverse',profile:'streetverse',worldKind:'geographic',targets:['webxr','web'],assets:[{id:a.id,version:a.version}]};
 const m=createQuantumGameBuildManifest(input,[a]);
 assert.equal(m.totalAssetBytes,120);assert.equal(m.assets[0].sha256,a.sha256);
 assert.equal(m.compiled,false);assert.equal(m.assetsVerified,false);assert.equal(m.publishAuthority,false);
 assert.deepEqual(m.targets,['web','webxr']);
 assert.throws(()=>createQuantumGameBuildManifest({...input,id:'other'},[a]),/unavailable/);
 assert.throws(()=>createQuantumGameBuildManifest({...input,assets:[...input.assets,...input.assets]},[a]),/Duplicate/);
 assert.throws(()=>createQuantumGameBuildManifest({...input,profile:'sports'},[a]),/requires XR/);
 assert.throws(()=>createQuantumGameBuildManifest(input,[{...a,rights:'pending'}]),/rights review/);
})

import {composeQuantumScene} from '../src/data/QuantumSceneComposer.ts'
test('scene composer pins reusable GLBs and rejects invalid placements',()=>{
 const a={id:'building',version:'1.0.0',kind:'glb',sha256:'a'.repeat(64),bytes:120,source:'fixture',license:'original fixture',rights:'approved',games:['streetverse']};
 const build=createQuantumGameBuildManifest({id:'streetverse',profile:'streetverse',worldKind:'geographic',targets:['web'],assets:[{id:a.id,version:a.version}]},[a]);
 const p={id:'building-one',assetId:a.id,version:a.version,position:[10,0,20],rotation:[0,0,0],scale:[1,1,1],collision:'static'};
 const scene={id:'test-district',spawn:[0,1.6,0],placements:[p]};
 const result=composeQuantumScene(build,scene);
 assert.equal(result.placements[0].sha256,a.sha256);assert.equal(result.runtimeLoaded,false);assert.equal(result.walkabilityVerified,false);
 assert.throws(()=>composeQuantumScene(build,{...scene,placements:[p,p]}),/duplicate/);
 assert.throws(()=>composeQuantumScene(build,{...scene,placements:[{...p,scale:[0,1,1]}]}),/transform/);
 assert.throws(()=>composeQuantumScene(build,{...scene,placements:[{...p,version:'2.0.0'}]}),/locked GLB/);
})

import {verifySceneGLB,loadQuantumScene} from '../src/runtime/QuantumSceneRuntime.ts'
test('scene runtime rejects tampered GLB and loads original synthetic geometry',async()=>{
 const {bytes}=await buildGeoCloneGLB({schema:'tryamm.geographic-footprint-plan.v1',source:'fixture',acquiredOn:'2026-12-11',origin:[0,0],productionCertified:false,publishAuthority:false,exactDigitalTwin:false,buildings:[{id:'a',heightMeters:4,heightStatus:'estimated',polygons:[[[[0,0],[4,0],[4,4],[0,4],[0,0]]]]}]});
 const data=Uint8Array.from(bytes).buffer;
 const a={id:'block',version:'1.0.0',kind:'glb',sha256:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length,source:'fixture',license:'original fixture',rights:'approved',games:['streetverse']};
 const build=createQuantumGameBuildManifest({id:'streetverse',profile:'streetverse',worldKind:'fictional',targets:['web'],assets:[{id:a.id,version:a.version}]},[a]);
 const plan=composeQuantumScene(build,{id:'scene',spawn:[-5,1.6,0],placements:[{id:'building',assetId:a.id,version:a.version,position:[10,0,0],rotation:[0,0,0],scale:[1,1,1],collision:'static'}]});
 assert.equal(await verifySceneGLB(build.assets[0],data),true);
 await assert.rejects(verifySceneGLB({...build.assets[0],sha256:'0'.repeat(64)},data),/hash mismatch/);
 const runtime=await loadQuantumScene(build,plan,async()=>data);
 assert.equal(runtime.root.children.length,1);assert.equal(runtime.staticColliders.length,1);assert.equal(runtime.root.children[0].position.x,10);assert.equal(runtime.publishAuthority,false);
 runtime.dispose();
 const aborted=new AbortController();aborted.abort();
 await assert.rejects(loadQuantumScene(build,plan,async()=>data,aborted.signal),/aborted/);
})
