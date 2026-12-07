'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { registerHoloConnect } = require('../lib/holoconnect-signaling');
function setup() {
  const sockets = new Map();
  const ns = { use(fn) { this.auth = fn; }, on(event, fn) { this.connect = fn; },
    to(id) { return { emit: (...args) => sockets.get(id).received.push(args) }; } };
  registerHoloConnect({ of: () => ns }, { authenticate: s => s.allowed ? {id:s.id} : null });
  function connect(id, allowed=true) {
    const s = { id, allowed, data:{}, handlers:{}, received:[], on(e, fn) { this.handlers[e]=fn; } };
    ns.auth(s, err => { s.error=err; if (!err) { sockets.set(id,s); ns.connect(s); } });
    return s;
  }
  function call(s,event,...args) { let result; s.handlers[event](...args,r=>{result=r;}); return result; }
  return {connect,call};
}
test('reject unauthenticated socket', () => {
  const {connect}=setup(); assert.ok(connect('x',false).error);
});
test('three-person room, targeted signaling and cleanup', () => {
  const {connect,call}=setup(), a=connect('a'), b=connect('b'), c=connect('c'), d=connect('d');
  const {roomId}=call(a,'holo:create');
  assert.match(roomId,/^[a-f0-9]{48}$/);
  assert.equal(call(d,'holo:join','invalid').ok,false);
  assert.deepEqual(call(b,'holo:join',roomId),{ok:true,peers:['a']});
  assert.deepEqual(call(c,'holo:join',roomId),{ok:true,peers:['a','b']});
  assert.equal(call(d,'holo:join',roomId).ok,false);
  assert.deepEqual(a.received.at(-1),['holo:peer-ready',{peerId:'c'}]);
  const offer={type:'offer',payload:{type:'offer',sdp:'test'},to:'b'};
  const before=c.received.length;
  assert.equal(call(d,'holo:signal',offer).ok,false);
  assert.equal(call(a,'holo:signal',{...offer,to:'d'}).ok,false);
  assert.equal(call(a,'holo:signal',{...offer,to:'a'}).ok,false);
  assert.equal(call(a,'holo:signal',offer).ok,true);
  assert.deepEqual(b.received.at(-1),['holo:signal',{type:offer.type,payload:offer.payload,from:'a'}]);
  assert.equal(c.received.length,before);
  assert.equal(call(a,'holo:signal',{...offer,type:'unknown'}).ok,false);
  b.handlers.disconnect();
  assert.deepEqual(a.received.at(-1),['holo:peer-left',{peerId:'b'}]);
  assert.equal(call(a,'holo:signal',offer).ok,false);
  assert.equal(call(a,'holo:signal',{...offer,to:'c'}).ok,true);
});
