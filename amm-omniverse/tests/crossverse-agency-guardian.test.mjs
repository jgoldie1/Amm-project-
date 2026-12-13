import {GLOBAL_SOCIAL_REVIEW} from '../src/runtime/CrossVerseGlobalSocialCatalog.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {planCrossVerseSafetyReview,SAFETY_ACTIONS} from '../src/runtime/CrossVerseAgencyGuardian.mjs'
test('all existing destinations and additional policy lanes remain scoped to source',()=>{
 for(const platform of ['tryamm','youtube','twitch','tiktok','instagram','facebook','bigo','kick','discord','snapchat','custom-rtmp']){
  for(const action of SAFETY_ACTIONS){
   const p=planCrossVerseSafetyReview({platform,action,recordingRequested:true})
   assert.equal(p.requiresProviderReview,platform!=='tryamm');assert.equal(p.humanApprovalRequired,!['flag','summarize'].includes(action))
   assert.equal(p.recordingConsentRequired,true)
   for(const k of ['recordingAuthorized','providerAuthorized','externalExecution','accountSanctionAuthorized','publicEvidenceAuthorized','mergedChat','earningsChanged','automaticCrossPlatformBan'])assert.equal(p[k],false)
  }
 }
})
test('unrecognized platform and actions fail closed',()=>{
 for(const x of [{platform:'constructor'},{action:'publish'},{recordingRequested:'yes'}])assert.throws(()=>planCrossVerseSafetyReview({platform:'tryamm',action:'flag',...x}))
})
test('shared review panel is connected to existing CrossVerse economy, agency and LIVE surfaces',()=>{
 for(const path of ['CrossVerseCreatorEconomyCenter','StaysAgencyFamilyHub','LiveCenter'])assert.match(readFileSync(new URL('../src/components/'+path+'.tsx',import.meta.url),'utf8'),/<CrossVerseAgencyGuardianPanel\/>/)
 assert.match(readFileSync(new URL('../src/components/CrossVerseAgencyGuardianPanel.tsx',import.meta.url),'utf8'),/DEFAULT_STREAM_DESTINATIONS\.map/)
})

test('regional discovery catalog has unique IDs and grants no broadcasting, chat import or settlement',()=>{
 assert.equal(GLOBAL_SOCIAL_REVIEW.length,16)
 assert.equal(new Set(GLOBAL_SOCIAL_REVIEW.map(d=>d.id)).size,16)
 for(const d of GLOBAL_SOCIAL_REVIEW){
  assert.equal(d.connection,'review-only')
  assert.equal(d.broadcastAuthorized,false)
  assert.equal(d.chatImportAuthorized,false)
  assert.equal(d.settlementAuthorized,false)
  assert.equal(new URL(d.reference).protocol,'https:')
  const result=planCrossVerseSafetyReview({platform:d.id,action:'report',recordingRequested:true})
  assert.equal(result.requiresProviderReview,true)
  assert.equal(result.recordingAuthorized,false)
  assert.equal(result.externalExecution,false)
 }
})
