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
