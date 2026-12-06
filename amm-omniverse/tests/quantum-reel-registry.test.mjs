import test from 'node:test'
import assert from 'node:assert/strict'
import {REEL_CHANNELS,prepareReelProject} from '../api/_lib/quantum-reel-registry.js'
const tenantId='tenant-a'
const fixture=()=>({tenantId,projectId:'reel-1',channel:'el-saturn',aspectRatio:'9:16',durationMs:30000,assets:[{tenantId,assetId:'clip-1',kind:'video',mediaDigest:'a'.repeat(64),rightsEvidenceDigest:'b'.repeat(64)}]})
test('seventeen distinct channels share one draft contract',()=>{assert.equal(new Set(REEL_CHANNELS).size,17);for(const channel of REEL_CHANNELS){const r=prepareReelProject({...fixture(),channel},{tenantId});assert.equal(r.channel,channel);assert.equal(r.published,false);assert.equal(r.rendered,false)}})
test('five minute project bound and deterministic fingerprint',()=>{const f=fixture();f.durationMs=300000;const r=prepareReelProject(f,{tenantId});assert.equal(r.manifestDigest,prepareReelProject(f,{tenantId}).manifestDigest);f.durationMs++;assert.throws(()=>prepareReelProject(f,{tenantId}),TypeError)})
test('reject missing rights references and cross-tenant assets',()=>{for(const mutate of [f=>delete f.assets[0].rightsEvidenceDigest,f=>f.assets[0].tenantId='tenant-b',f=>f.channel='unknown',f=>f.assets.push(f.assets[0])]){const f=fixture();mutate(f);assert.throws(()=>prepareReelProject(f,{tenantId}),TypeError)}})
