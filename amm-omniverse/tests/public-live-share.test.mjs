import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {publicLiveShare} from '../api/_lib/public-live-share.js'
const room={room_name:'tryamm-live-demo',host_user_id:'owner',status:'open',visibility:'public'}
test('explicitly public owner receives a viewer-only URL',()=>assert.deepEqual(publicLiveShare(room,'owner'),{room:'tryamm-live-demo',role:'viewer',path:'/live?watch=tryamm-live-demo',automaticPublishing:false}))
test('deny unauthorized, private, unlisted, unspecified, closed and malformed rooms',()=>{
 assert.equal(publicLiveShare(room,'other'),null)
 assert.equal(publicLiveShare(room,null),null)
 for(const visibility of ['private','unlisted',null,undefined,''])assert.equal(publicLiveShare({...room,visibility},'owner'),null)
 assert.equal(publicLiveShare({...room,status:'closed'},'owner'),null)
 for(const room_name of ['','../admin','abc?x=1','a'.repeat(81)])assert.equal(publicLiveShare({...room,room_name},'owner'),null)
})
test('source integration retains server auth, viewer role and youth gate',()=>{
 const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8')
 const panel=read('../api/live/panel.js'),live=read('../src/components/LiveCenter.tsx'),entry=read('../src/main.tsx')
 assert.ok(panel.indexOf('const user=await requireUser')<panel.indexOf("action==='prepare_public_share'"))
 assert.ok(panel.includes('publicLiveShare(current,user.id)'))
 assert.ok(live.includes("youthViewerOnly||sharedRoom?'viewer':initialRole"))
 assert.ok(live.includes("connected&&role==='host'&&!youthViewerOnly&&!sharedRoom"))
 assert.ok(live.includes('room:activeRoom'))
 assert.ok(entry.includes("get('watch')"))
 assert.ok(entry.includes('sharedRoom={watch||undefined}'))
})
