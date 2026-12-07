'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../public/holoconnect-media.js'),'utf8');
function setup(){
 const tracks=[{kind:'audio',enabled:true,stop(){this.stopped=true;}},{kind:'video',enabled:true,stop(){this.stopped=true;}}];
 const stream={getTracks:()=>tracks};
 const listeners=new Map();
 const socket={id:'self',on(e,f){listeners.set(e,f);},once(e,f){listeners.set(e,f);},off(e,f){if(listeners.get(e)===f)listeners.delete(e);},connect(){listeners.get('connect')?.();},disconnect(){listeners.get('disconnect')?.();},timeout(){return this;},emit(e,...args){args.at(-1)(null,{ok:true,roomId:'test-room'});}};
 let resolveCapture;
 const capture={start:()=>new Promise(r=>{resolveCapture=r;}),stop(){tracks.forEach(t=>t.stop());}};
 const events=[];
 const context={io:()=>socket,RTCPeerConnection:class{},createHoloCapture:()=>capture,setTimeout,clearTimeout};
 vm.runInNewContext(source,context);
 const call=context.createHoloCall({token:'test',onLocal:s=>events.push(s),onStatus:s=>events.push(s)});
 return {call,tracks,stream,events,resolve:()=>resolveCapture(stream)};
}
test('starts local capture, creates room, mutes tracks and stops',async()=>{
 const s=setup(), pending=s.call.begin({consent:true});s.resolve();
 assert.equal((await pending).roomId,'test-room');
 s.call.mute('audio',true);assert.equal(s.tracks[0].enabled,false);
 s.call.mute('audio',false);assert.equal(s.tracks[0].enabled,true);
 s.call.stop();assert.ok(s.tracks.every(t=>t.stopped));assert.equal(s.events.at(-1),'ended');
});
test('cancel while capture pending rejects stale completion',async()=>{
 const s=setup(), pending=s.call.begin({consent:true});
 s.call.stop();s.resolve();
 await assert.rejects(pending,/cancelled/);assert.ok(s.tracks.every(t=>t.stopped));
 assert.equal(s.events.includes('room-ready'),false);
});
test('duplicate start rejected',async()=>{
 const s=setup(), pending=s.call.begin({consent:true});
 await assert.rejects(s.call.begin({consent:true}),/already active/);
 s.resolve();await pending;s.call.stop();
});
