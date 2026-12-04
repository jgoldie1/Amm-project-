import test from 'node:test'
import assert from 'node:assert/strict'
import handler from '../api/media/discover.js'
async function call(query,method='GET'){
 const out={headers:{}};
 await handler({query,method},{setHeader(k,v){out.headers[k]=v},status(n){out.status=n;return this},json(v){out.body=v;return this}});
 return out;
}
test('all eleven adapters normalize discovery and deny broadcasting',async()=>{
 const original=globalThis.fetch;
 const fixtures={
 history:{archived_snapshots:{closest:{available:true,timestamp:'20000101000000',url:'http://web.archive.org/web/20000101000000/https://example.org'}}},
 research:{message:{items:[{DOI:'10.1234/example',title:['Research']}]}} ,
 commons:{query:{pages:{1:{pageid:1,title:'Historical image'}}}},
 heritage:{resultList:{result:[{source:'MED',id:'123',title:'Research article',authorString:'Author'}]}},
 radio:[{name:'Station',homepage:'https://example.org/radio',country:'US'}],
 books:{docs:[{key:'/works/OL1W',title:'Book',author_name:['Author']}]},
 library:{results:[{title:'Film',id:'http://www.loc.gov/item/1'}]},
 archive:{response:{docs:[{title:'Film',identifier:'film'}]}},
 science:{collection:{items:[{data:[{title:'Space',nasa_id:'abc'}]}]}},
 news:{articles:[{title:'News',url:'https://example.org/news',domain:'example.org'}]},
 audio:{results:[{title:'Song',foreign_landing_url:'https://example.org/song',license:'cc0'}]}
 };
 try{for(const [provider,fixture] of Object.entries(fixtures)){
 globalThis.fetch=async(url,opts)=>{assert.equal(new URL(url).protocol,'https:');assert.equal(opts.redirect,'error');return Response.json(fixture)};
 const r=await call({provider,q:'history'});assert.equal(r.status,200);assert.equal(r.body.items.length,1);if(provider==='library')assert.equal(r.body.items[0].url,'https://www.loc.gov/item/1');assert.equal(r.body.items[0].broadcastAllowed,false);assert.equal(r.body.mode,'discovery-only');assert.equal(r.body.items[0].rightsStatus,'review-required');
 }}finally{globalThis.fetch=original}
});
test('rejects unsupported inputs without network access',async()=>{
 for(const query of [{provider:'constructor'},{provider:'unknown'},{q:''},{q:['x']},{q:'a'.repeat(101)}])assert.equal((await call(query)).status,400);
 assert.equal((await call({},'POST')).status,405);
});
test('provider errors fail safely',async()=>{
 const original=globalThis.fetch;
 try{globalThis.fetch=async()=>{throw Error('private upstream detail')};const r=await call({provider:'news'});assert.equal(r.status,502);assert.equal(r.body.error,'Media provider unavailable');}finally{globalThis.fetch=original}
});

test('homepage exposes lazy media search and catalog calls gateway',async()=>{
 const {readFileSync}=await import('node:fs');
 const home=readFileSync(new URL('../src/components/TryammHoloVerseHome.tsx',import.meta.url),'utf8');
 const panel=readFileSync(new URL('../src/components/QuantumMediaDiscovery.tsx',import.meta.url),'utf8');
 assert.match(home,/OPEN QUANTUM MEDIA DISCOVERY/);
 assert.match(home,/lazy\(\(\)=>import\('\.\/QuantumMediaDiscovery'\)\)/);
 assert.ok(panel.includes('/api/media/discover?'));
 assert.ok(panel.includes('Rights review required'));
 assert.ok(panel.includes('noopener noreferrer'));
});

test('external links reject insecure, malformed and credential-bearing URLs',async()=>{
 const original=globalThis.fetch;
 try{
 globalThis.fetch=async()=>Response.json({articles:['http://example.org','https://','https://user:pass@example.org','javascript:alert(1)','https://example.org/safe'].map(url=>({title:'News',url}))});
 const r=await call({provider:'news'});assert.equal(r.status,200);assert.deepEqual(r.body.items.map(x=>x.url),['https://example.org/safe']);
 }finally{globalThis.fetch=original}
});

test('search responses are never shared-cacheable',async()=>{
 const original=globalThis.fetch;
 try{globalThis.fetch=async()=>Response.json({articles:[]});
 assert.equal((await call({provider:'news',q:'private search'})).headers['Cache-Control'],'private, no-store');
 assert.equal((await call({provider:'unknown'})).headers['Cache-Control'],'no-store');
 globalThis.fetch=async()=>{throw Error('upstream')};
 assert.equal((await call({provider:'news'})).headers['Cache-Control'],'no-store');
 }finally{globalThis.fetch=original}
});

test('rejects oversized streamed bodies even without content length',async()=>{
 const original=globalThis.fetch;
 try{globalThis.fetch=async()=>new Response(new Uint8Array(2000001));assert.equal((await call({provider:'news'})).status,502);
 globalThis.fetch=async()=>new Response('{}',{headers:{'content-length':'2000001'}});assert.equal((await call({provider:'news'})).status,502);
 }finally{globalThis.fetch=original}
});
