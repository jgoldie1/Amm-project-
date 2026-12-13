import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {addStreetVerseChicagoFullRailNetwork3D} from '../src/runtime/StreetVerseChicagoFullRailNetwork3D.ts';

test('eight synthetic rail lines mount and train doors retain individual positions',()=>{
 const old={window:globalThis.window,document:globalThis.document,requestAnimationFrame:globalThis.requestAnimationFrame,cancelAnimationFrame:globalThis.cancelAnimationFrame};
 const w=new EventTarget();
 globalThis.window=w;
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>null})};
 globalThis.requestAnimationFrame=()=>1;
 globalThis.cancelAnimationFrame=()=>{};
 let runtime;
 const emit=(name,detail)=>w.dispatchEvent(new CustomEvent(name,{detail}));
 try{
  let ready;
  w.addEventListener('tryamm:streetverse-rail-network-ready',e=>{ready=e.detail;});
  const scene=new THREE.Scene();
  runtime=addStreetVerseChicagoFullRailNetwork3D(scene);
  assert.equal(runtime.lines,8);
  assert.deepEqual(ready.subway,['red','blue']);
  assert.equal(ready.elevated.length,5);
  const trains=runtime.group.children.filter(g=>typeof g.userData.doorsOpen==='boolean');
  assert.equal(trains.length,8);
  const red=trains[0];
  const doors=[];red.traverse(o=>{if(o.userData.doorSide)doors.push(o);});
  assert.equal(doors.length,8);
  const pose=open=>doors.forEach(o=>assert.ok(Math.abs(o.position.x-(o.userData.doorSide*1.15+(open?o.userData.doorSide*.38:0)))<1e-9));
  pose(false);
  emit('tryamm:transit-line-active',{lineId:'red',stopIndex:0,stop:'Synthetic station'});
  pose(false);
  // At an arbitrary position the normal station interlock must reject opening.
  red.position.x=-80;
  emit('tryamm:l-train-doors',{lineId:'red',open:true});
  assert.equal(red.userData.doorsOpen,false);pose(false);
  // Place the simulated vehicle at the first synthetic target, with speed zero.
  red.position.x=-29;
  emit('tryamm:l-train-doors',{lineId:'red',open:true});
  assert.equal(red.userData.doorsOpen,true);pose(true);
  emit('tryamm:l-train-doors',{lineId:'red',open:false});
  assert.equal(red.userData.doorsOpen,false);pose(false);
  emit('tryamm:transit-network-restored',{});
  pose(false);
 }finally{
  runtime?.dispose();
  for(const [k,v] of Object.entries(old)){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}
 }
});
