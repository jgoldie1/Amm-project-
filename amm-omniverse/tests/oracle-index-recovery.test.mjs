import test from 'node:test'
import assert from 'node:assert/strict'
import {queryOracle,rankPublishedItems} from '../api/oracle/search.js'
const base='https://example.com'
const now=Date.now()
const fixture={id:'chicago-1',headline:'Chicago transit update',summary:'Public transport notice',region:'Chicago',sourceName:'Synthetic public feed',url:'https://example.com/chicago',verificationStatus:'official',live:true,privacyMode:'public',reviewedAt:new Date(now-1000).toISOString(),expiresAt:new Date(now+3600000).toISOString()}
const json=value=>new Response(JSON.stringify(value),{headers:{'content-type':'application/json'}})
const healthy=rows=>async url=>url.includes('/items?live=true')?json(rows):json({status:'DISABLED',publishAuthority:false})
test('unconfigured backend never makes a request',async()=>{
 const r=await queryOracle('Chicago',{base:'',fetcher:()=>{throw Error('unexpected network')}})
 assert.equal(r.configured,false);assert.equal(r.degraded,true);assert.equal(r.indexStatus,'BACKEND_NOT_CONFIGURED')
})
test('network outage does not masquerade as empty results',async()=>{
 const r=await queryOracle('Chicago',{base,fetcher:async()=>{throw Error('offline')}})
 assert.equal(r.degraded,true);assert.equal(r.indexStatus,'UNAVAILABLE');assert.equal(r.crawler.status,'UNAVAILABLE')
})
test('HTML and malformed backend shapes are unavailable',async()=>{
 for(const response of [()=>new Response('<html>fallback</html>',{headers:{'content-type':'text/html'}}),()=>json({ok:true})]){
  const r=await queryOracle('Chicago',{base,fetcher:async()=>response()})
  assert.equal(r.indexStatus,'UNAVAILABLE');assert.equal(r.degraded,true)
 }
})
test('healthy empty index is distinct from offline',async()=>{
 const r=await queryOracle('Chicago',{base,fetcher:healthy([])})
 assert.equal(r.degraded,false);assert.equal(r.indexStatus,'NO_PUBLISHED_MATCHES');assert.equal(r.crawler.status,'DISABLED')
})
test('search returns reviewed public evidence, source URL and relevant hits',async()=>{
 const r=await queryOracle('Chicago',{base,fetcher:healthy([fixture,{...fixture,id:'other',headline:'Lagos',summary:'Other',region:'Nigeria'}])})
 assert.equal(r.indexStatus,'MATCHES_FOUND');assert.equal(r.results.length,1);assert.equal(r.results[0].sourceUrl,fixture.url)
})
test('queued, private, stale, unreviewed and unsafe URL records excluded',()=>{
 const rows=[{...fixture,live:false},{...fixture,privacyMode:'consented'},{...fixture,expiresAt:new Date(now-1).toISOString()},{...fixture,reviewedAt:null},{...fixture,verificationStatus:'ingested'},{...fixture,url:'javascript:alert(1)'},{...fixture,url:'https://user:pass@example.com/'}]
 assert.deepEqual(rankPublishedItems(rows,'Chicago',now),[])
})
test('crawler failure preserves valid index evidence without granting publish authority',async()=>{
 const r=await queryOracle('Chicago',{base,fetcher:async url=>{if(url.includes('/items?'))return json([fixture]);throw Error('offline')}})
 assert.equal(r.results.length,1);assert.equal(r.degraded,true);assert.equal(r.crawler.status,'UNAVAILABLE');assert.equal(r.publicationAuthorized,false)
})
test('unexpected crawler status cannot grant authority',async()=>{
 const r=await queryOracle('Chicago',{base,fetcher:async url=>url.includes('/items?')?json([]):json({status:'LIVE',publishAuthority:true})})
 assert.equal(r.crawler.status,'UNAVAILABLE');assert.equal(r.crawler.publishAuthority,false)
})
