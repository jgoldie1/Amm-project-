import test from 'node:test'
import assert from 'node:assert/strict'
import handler from '../api/media/discover.js'
import {readFileSync} from 'node:fs'
test('Quantum regression: 1000 deterministic invalid requests never reach upstream',async()=>{
 const original=globalThis.fetch;let calls=0;
 globalThis.fetch=async()=>{calls++;throw Error('unexpected upstream')};
 try{
  for(let i=0;i<1000;i++){
   const query=[{provider:'invalid-'+i},{q:'x'.repeat(101+i)},{q:['topic',String(i)]},{provider:['news',String(i)]}][i%4];
   let status,body;
   await handler({method:'GET',query},{setHeader(){},status(n){status=n;return this},json(v){body=v;return this}});
   assert.equal(status,400,'scenario '+i);assert.equal(body.error,'Invalid provider or query');
  }
  assert.equal(calls,0);
 }finally{globalThis.fetch=original}
});
test('Quantum regression: media fallback follows filesystem and precedes SPA',()=>{
 const cfg=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));
 const fs=cfg.routes.findIndex(x=>x.handle==='filesystem');
 const api=cfg.routes.findIndex(x=>x.src==='/api/media/.*'&&x.status===404);
 const spa=cfg.routes.findIndex(x=>x.src==='/.*'&&x.dest==='/index.html');
 assert.ok(fs>=0&&api>fs&&spa>api);
 assert.equal(cfg.routes.find(x=>x.src==='/').dest,'/index.html');
});
