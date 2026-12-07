import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createBusinessWorldNavigator} from '../api/_lib/business-world-navigation.js';
const catalog=JSON.parse(readFileSync(new URL('../docs/internal/business-world-catalog.json',import.meta.url),'utf8'));
test('every registered world supports adjacent room traversal and recovery',()=>{
 for(const entry of catalog.entries){
  const n=createBusinessWorldNavigator(entry);let s=n.start();const seen=new Set([s.roomId]);
  for(;;){const next=n.destinations(s).find(x=>!seen.has(x.id));if(!next)break;s=n.move(s,next.id);seen.add(s.roomId);}
  assert.ok(seen.size>=2);assert.deepEqual(n.restore(JSON.parse(JSON.stringify(n.save(s)))),s);
  if(entry.id==='bj-frances')assert.equal(seen.size,53);
 }
});
test('invalid movement, cross-world and modified checkpoints are rejected',()=>{
 const a=createBusinessWorldNavigator(catalog.entries[0]),b=createBusinessWorldNavigator(catalog.entries[1]);
 const s=a.start();assert.throws(()=>a.move(s,'room-999'),/not_adjacent/);
 const c=a.save(s);assert.throws(()=>a.restore({...c,steps:99}),/integrity_mismatch/);
 assert.throws(()=>b.restore(c),/invalid_checkpoint/);
 assert.throws(()=>createBusinessWorldNavigator(catalog.entries[0],'website').start(),/world_not_enabled/);
});
