import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {inspectPublicText,scanPublicBuild} from '../scripts/vquantum-public-bundle-guardian.mjs'
const jwt=role=>Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url')+'.'+Buffer.from(JSON.stringify({role})).toString('base64url')+'.'+'fixtureSignature'
test('public keys permitted; privileged credentials blocked',()=>{
 assert.deepEqual(inspectPublicText('sb_publishable_'+'fixture0123456789 '+jwt('anon')),[])
 assert.deepEqual(inspectPublicText('sb_secret_'+'fixture0123456789 '+jwt('service_role')),['supabase-secret-key','supabase-service-role-jwt'])
 assert.deepEqual(inspectPublicText('sk_live_'+'fixture0123456789'),['stripe-live-secret'])
})
test('public build reports only relative filenames and finding kinds',async()=>{
 const dir=await mkdtemp(path.join(tmpdir(),'public-guardian-'))
 try{await assert.rejects(scanPublicBuild(dir),/No public/);await writeFile(path.join(dir,'bundle.js'),'sb_secret_'+'fixture0123456789');const r=await scanPublicBuild(dir);assert.equal(r.passed,false);assert.deepEqual(r.findings,[{file:'bundle.js',kinds:['supabase-secret-key']}]);assert.ok(!JSON.stringify(r).includes('fixture0123456789'))}finally{await rm(dir,{recursive:true,force:true})}
})
