import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {searchOracle} from '../api/oracle/search.js'
import {searchLocalWorldCatalog} from '../api/_lib/oracle-local-world-index.js'

const base='https://backend.example.com'
const status={status:'DISABLED',mode:'metadata-first',publishAuthority:true}
const row={id:'a',headline:'Chicago public report',summary:'Synthetic fixture',region:'Chicago',sourceName:'Fixture',verificationStatus:'official',privacyMode:'public',live:true}
const read=(items,crawler=status)=>async url=>url.includes('/items')?items:crawler
test('missing backend falls back to owned catalog without live claims',async()=>{
 const r=await searchOracle('Chicago',{base:null})
 assert.equal(r.indexStatus,'BACKEND_NOT_CONFIGURED')
 assert.equal(r.degraded,true)
 assert.equal(r.results[0].id,'tryamm-world:chicago')
 assert.equal(r.results[0].live,false)
 assert.equal(r.results[0].verification,'internal-catalog')
})
test('backend outage does not masquerade as empty search',async()=>{
 const r=await searchOracle('Chicago',{base,read:async()=>{throw Error('fixture failure')}})
 assert.equal(r.indexStatus,'UNAVAILABLE')
 assert.equal(r.crawler.status,'UNAVAILABLE')
 assert.equal(r.degraded,true)
 assert.equal(r.results[0].live,false)
})
test('malformed upstream index is unavailable',async()=>{
 const r=await searchOracle('Chicago',{base,read:read({unexpected:true})})
 assert.equal(r.indexStatus,'UNAVAILABLE')
})
test('empty healthy index remains distinguishable from failure',async()=>{
 const r=await searchOracle('unmatched',{base,read:read([])})
 assert.equal(r.indexStatus,'AVAILABLE')
 assert.equal(r.degraded,false)
 assert.deepEqual(r.results,[])
})
test('only relevant public reviewed live records and no publication authority',async()=>{
 const r=await searchOracle('Chicago',{base,read:read([row,{...row,id:'other',headline:'London',region:'London'},{...row,id:'draft',live:false},{...row,id:'private',privacyMode:'consented'},{...row,id:'unverified',verificationStatus:'ingested'}])})
 assert.deepEqual(r.results.map(x=>x.id),['a'])
 assert.equal(r.liveAuthority,false)
 assert.equal(r.crawler.publishAuthority,false)
})
test('crawler outage preserves reviewed index results',async()=>{
 const r=await searchOracle('Chicago',{base,read:async url=>{if(url.includes('/items'))return [row];throw Error('fixture')}})
 assert.equal(r.results[0].id,'a')
 assert.equal(r.indexStatus,'AVAILABLE')
 assert.equal(r.degraded,true)
})
test('local index covers each registered virtual city and preserves its current status',()=>{
 const src=readFileSync(new URL('../src/data/StreetVerseGlobalRegistry.ts',import.meta.url),'utf8')
 const cities=[...src.matchAll(/\{id:'([^']+)',name:'([^']+)',country:'([^']+)',region:'([^']+)',status:'([^']+)'/g)]
 assert.ok(cities.length>0)
 for(const [,id,name,,,status] of cities){
  const r=searchLocalWorldCatalog([name.toLowerCase()]).find(x=>x.id==='tryamm-world:'+id)
  assert.ok(r,id)
  assert.ok(r.summary.includes('designation: '+status+'.'),id)
  assert.equal(r.live,false)
 }
})
