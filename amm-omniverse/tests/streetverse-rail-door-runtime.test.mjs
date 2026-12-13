import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {addStreetVerseChicagoFullRailNetwork3D,chicagoRailStations,advanceChicagoRailPosition} from '../src/runtime/StreetVerseChicagoFullRailNetwork3D.ts';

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
  emit('tryamm:transit-evacuation',{});
  assert.equal(red.userData.doorsOpen,false);
  emit('tryamm:transit-line-active',{lineId:'red',stopIndex:0,stop:'Synthetic station'});
  pose(false);
  emit('tryamm:transit-line-active',{lineId:'red',stopIndex:NaN,stop:'Invalid'});
  // At an arbitrary position the normal station interlock must reject opening.
  red.position.x=-80;
  emit('tryamm:l-train-doors',{lineId:'red',open:true});
  assert.equal(red.userData.doorsOpen,false);pose(false);
  // Place the simulated vehicle at the first synthetic target, with speed zero.
  red.position.x=chicagoRailStations('red')[0].trainX;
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

test('mobile pilot mounts only Pink Line, reduces crowds and removes scene on disposal',()=>{
 const old={window:globalThis.window,document:globalThis.document,requestAnimationFrame:globalThis.requestAnimationFrame,cancelAnimationFrame:globalThis.cancelAnimationFrame};
 globalThis.window=new EventTarget();
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>null})};
 globalThis.requestAnimationFrame=()=>1;
 globalThis.cancelAnimationFrame=()=>{};
 let runtime;
 try{
  const scene=new THREE.Scene();let ready;
  window.addEventListener('tryamm:streetverse-rail-network-ready',e=>{ready=e.detail;});
  assert.throws(()=>addStreetVerseChicagoFullRailNetwork3D(scene,{lineIds:['missing']}));
  assert.equal(scene.children.length,0);
  runtime=addStreetVerseChicagoFullRailNetwork3D(scene,{lineIds:['pink'],mobilePreview:true});
  assert.equal(runtime.lines,1);assert.equal(runtime.subwayLines,0);assert.equal(runtime.visiblePassengers,4);
  assert.deepEqual(ready.elevated,['pink']);assert.deepEqual(ready.subway,[]);
  const lights=[];runtime.group.traverse(o=>{if(o.isPointLight&&o.visible)lights.push(o);});
  assert.equal(lights.length,0);
  runtime.dispose();runtime=null;assert.equal(scene.children.length,0);
 }finally{
  runtime?.dispose();
  for(const [k,v] of Object.entries(old)){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}
 }
});

test('synthetic stops follow platform spacing and remain within track bounds',()=>{
 for(const id of ['red','blue','brown','green','orange','pink','purple','yellow']){
  const stations=chicagoRailStations(id);
  assert.ok(stations.length>=3);
  assert.equal(new Set(stations.map(s=>s.trainX)).size,stations.length);
  for(let i=1;i<stations.length;i++)assert.equal(stations[i].platformX-stations[i-1].platformX,['red','blue'].includes(id)?28:42);
 }
 assert.deepEqual(chicagoRailStations('missing'),[]);
});
test('manual train stops at target without overshoot in either direction',()=>{
 assert.deepEqual(advanceChicagoRailPosition(10,11,.05,210,10.2),{x:10.2,speed:0,stopped:true});
 assert.deepEqual(advanceChicagoRailPosition(10,11,.05,210,9.8),{x:9.8,speed:0,stopped:true});
 assert.deepEqual(advanceChicagoRailPosition(83.9,11,.05,210,null),{x:84,speed:0,stopped:true});
 assert.throws(()=>advanceChicagoRailPosition(0,NaN,.05,210,10));
});
