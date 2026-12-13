import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8')
const gateway=read('RecruitmentGatewayPreview.tsx')
const studio=read('HoloHumanWorkforcePreview.tsx')
test('gateway is loaded separately and receives no gameplay payload',()=>{
 assert.ok(studio.includes("lazy(()=>import('./RecruitmentGatewayPreview'))"))
 assert.ok(studio.includes('<RecruitmentGatewayPreview onClose={()=>setEmploymentOpen(false)}/>'))
 assert.ok(studio.includes('setShowVoice(false);setEmploymentOpen(true)'))
})
test('preview cannot submit real applications or collect personal information',()=>{
 assert.ok(gateway.includes('No gameplay data is transferred'))
 assert.ok(gateway.includes('Do not enter personal information'))
 assert.ok(gateway.includes('disabled={!ack}'))
 assert.ok(gateway.includes('setAck(false);setReview(false)'))
 assert.ok(gateway.includes('Live access remains unavailable'))
 assert.doesNotMatch(gateway,/\b(fetch|localStorage|sessionStorage)\s*[.(]/)
})
test('performance listeners are cleaned up and no background polling occurs',()=>{
 for(const event of ['online','offline']) {
 assert.ok(gateway.includes("addEventListener('"+event+"'"))
 assert.ok(gateway.includes("removeEventListener('"+event+"'"))
 }
 assert.doesNotMatch(gateway,/setInterval\s*\(/)
 assert.ok(gateway.includes('recruitmentPerformanceProfile'))
})
