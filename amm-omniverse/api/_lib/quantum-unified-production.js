import {compileRealityManifest,inspectRealityEvidence} from './quantum-reality-compiler.js'
import {prepareStudioOrder} from './quantum-global-studio.js'
import {prepareFeatureFilm,inspectFeatureCheckpoints} from './quantum-feature-film.js'
import {prepareHoloPlacement} from './quantum-holo-placement.js'
import {createHash} from 'node:crypto'
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex')
// Unifies existing validated drafts; independent trusted workers must resolve actual
// assets, verify rights and evidence, execute jobs, and obtain release approval.
export function prepareUnifiedProduction(input,{tenantId,nowMs}={}){
 const manifest=compileRealityManifest(input.production,{tenantId})
 const order=prepareStudioOrder({production:input.production,order:input.order,rights:input.rights},{tenantId,nowMs})
 const evidence=inspectRealityEvidence(input.production,input.outputEvidence??[],{tenantId})
 const film=input.film?prepareFeatureFilm(input.film,{tenantId}):null
 if(film&&(!manifest.outputs.some(o=>o.target==='movie')||film.scriptDigest!==manifest.canonDigest))throw new TypeError('Film canon or target mismatch')
 const checkpoints=film?inspectFeatureCheckpoints(input.film,input.checkpoints??[],{tenantId}):null
 if(!film&&input.checkpoints?.length)throw new TypeError('Unexpected checkpoints')
 if(!Array.isArray(input.placements??[])||(input.placements??[]).length>100)throw new TypeError('Invalid placements')
 const seen=new Set()
 const placements=(input.placements??[]).map(p=>{
  const result=prepareHoloPlacement(p,{tenantId,nowMs})
  const target=({'game-billboard':'game','game-product':'game','film-product':'movie',reel:'reel','live-overlay':'tv'})[result.surface]
  const matching=manifest.outputs.filter(o=>target?o.target===target:['ar','vr','mr'].includes(o.target))
  if(result.contentId!==manifest.productionId||seen.has(result.placementId)||!matching.some(o=>o.assets.some(a=>a.kind==='product'&&a.contentDigest===result.assetDigest&&a.rightsEvidenceDigest===result.rightsEvidenceDigest)))throw new TypeError('Placement not bound to production output')
  seen.add(result.placementId);return result
 })
 const plan={tenantId,manifestDigest:manifest.manifestDigest,orderDigest:order.orderDigest,filmDigest:film?.filmDigest??null,placementDigests:placements.map(p=>p.placementDigest)}
 return {...plan,productionDigest:digest(['tryamm-unified-v1',plan]),missingTargets:evidence.missingTargets,remainingSceneIds:checkpoints?.remainingSceneIds??[],placements,executionAuthorized:false,billingAuthorized:false,releaseAuthorized:false,published:false,requiresIndependentVerification:true}
}
