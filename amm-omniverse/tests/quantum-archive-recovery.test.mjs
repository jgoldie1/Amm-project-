import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {ARCHIVE_MODULES,CREATOR_RECOVERY,creatorInviteDraft} from '../src/quantum-character-engine/archiveRecoveryRegistry.mjs'
test('recovered source paths exist and are not marked production certified',()=>{
 assert.equal(new Set(ARCHIVE_MODULES.map(x=>x.id)).size,ARCHIVE_MODULES.length)
 for(const m of ARCHIVE_MODULES){assert.ok(existsSync(new URL('../'+m.source,import.meta.url)),m.source);assert.equal(m.productionVerified,false)}
})
test('creator records stay distinct and unresolved identities cannot be invited',()=>{
 assert.equal(new Set(CREATOR_RECOVERY.map(x=>x.id)).size,CREATOR_RECOVERY.length)
 for(const creatorId of ['rebecca-jameson','new-york-creator-slot','unknown'])assert.equal(creatorInviteDraft({creatorId,channel:'manual',ownerApproved:true}),null)
 assert.equal(creatorInviteDraft({creatorId:'kim-lucii',channel:'bigo'}),null)
 const d=creatorInviteDraft({creatorId:'kim-lucii',channel:'manual',ownerApproved:true})
 assert.equal(d.autoSend,false);assert.equal(d.requiresRecipientConsent,true)
})
