import * as T from 'three';
import {startReality,moveReality,nextGoal,completeRealityGoal,campusWalls} from './QuantumRealityBuilder.mjs';
import {campusGuides,talkToGuide} from './QuantumLivingCampusGuides.mjs';
import {startCampusActivity,campusActivityStep,advanceCampusActivity} from './QuantumCampusActivities.mjs';
let activity=null;
const $=id=>document.getElementById(id);
const canvas=$('scene');
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'low-power'});}catch(e){$('status').textContent='3D unavailable. Open the 2D fallback.';throw e}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.setSize(720,480,false);
const scene=new T.Scene();scene.background=new T.Color(0xaacfe5);
const camera=new T.PerspectiveCamera(52,1.5,0.1,300);
scene.add(new T.HemisphereLight(0xffffff,0x52634b,2));
const sun=new T.DirectionalLight(0xffffff,2);sun.position.set(30,60,20);scene.add(sun);
const terrain=new T.Group(),avatar=new T.Group();scene.add(terrain,avatar);
const materials=new Map();
function mat(color){if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color}));return materials.get(color)}
function box(parent,w,h,d,x,y,z,color){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);parent.add(m);return m}
let state=startReality(),target=new T.Vector3(),heading=0;
const body=box(avatar,.65,.85,.4,0,1.25,0,0x7358bd);
const head=new T.Mesh(new T.SphereGeometry(.28,12,8),mat(0xc89b73));head.position.y=1.98;avatar.add(head);
function limb(x,y,h,color){const pivot=new T.Group();pivot.position.set(x,y,0);avatar.add(pivot);box(pivot,.22,h,.24,0,-h/2,0,color);return pivot}
const legs=[limb(-.2,.83,.8,0x28374b),limb(.2,.83,.8,0x28374b)],arms=[limb(-.45,1.64,.7,0x7358bd),limb(.45,1.64,.7,0x7358bd)];
let marker;
function rebuild(){activity=null;$('activity').textContent='Start activity';for(const child of [...terrain.children]){child.traverse(o=>{if(o.isMesh)o.geometry.dispose()});terrain.remove(child)}
 box(terrain,174,.2,174,0,-.11,0,0x739477);
 for(const z of state.zones){const field=['track','soccer','park'].includes(z.id);
 box(terrain,z.w,.12,z.d,z.x,.06,z.z,field?0x4d8b55:0x9a9fa4);
 if(!field){
 // Furniture is deferred until its collision geometry is registered.
 }else{box(terrain,z.w*.85,.04,.15,z.x,.15,z.z,0xffffff);box(terrain,.15,.04,z.d*.8,z.x,.15,z.z,0xffffff);}
 }
 for(const wall of campusWalls(state.zones))box(terrain,wall.w,3,wall.d,wall.x,1.5,wall.z,0xb6aa9a);
 for(const guide of campusGuides(state.zones)){const npc=new T.Group();npc.position.set(guide.x,0,guide.z);terrain.add(npc);box(npc,.55,1.3,.35,0,.8,0,0x258c86);const face=new T.Mesh(new T.SphereGeometry(.23,10,8),mat(0xb98c68));face.position.y=1.65;npc.add(face);}
 marker=new T.Mesh(new T.RingGeometry(2,2.4,24),new T.MeshBasicMaterial({color:0xffdb55,side:T.DoubleSide}));marker.rotation.x=-Math.PI/2;terrain.add(marker);
 avatar.position.set(state.position.x,0,state.position.z);target.copy(avatar.position);body.material=mat({athlete:0x7358bd,musician:0xc6508e,broadcaster:0x2379ad,'logistics-owner':0x24756a,'media-owner':0x2379ad,'enterprise-owner':0x8057b8}[state.role]);status();}
function status(extra=''){const goal=nextGoal(state),zone=state.zones.find(z=>z.id===goal);marker.visible=!!zone;if(zone)marker.position.set(zone.x,.23,zone.z);$('status').textContent=(goal?'Next destination: '+goal:'All missions completed')+' • XP '+state.xp+(state.company?' • '+state.company.owner+' — owner • '+state.fictionalCredits+' simulated credits':'')+extra;}
function move(dx,dz){if(avatar.position.distanceTo(target)>.15)return;state=moveReality(state,dx,dz);target.set(state.position.x,0,state.position.z);heading=Math.atan2(dx,dz);status()}
$('reset').onclick=()=>{if(marker)marker.material.dispose();state=startReality($('world').value,$('role').value);rebuild()};
$('talk').onclick=()=>{if(avatar.position.distanceTo(target)>.15)return;const result=talkToGuide(state);state=result.state;status(' • '+result.message)};
$('activity').onclick=()=>{if(avatar.position.distanceTo(target)>.15)return;if(!activity||activity.finished){activity=startCampusActivity(state);$('activity').textContent=activity?campusActivityStep(activity):'Start activity';status(activity?' • '+activity.title:' • Approach a mission destination.');return;}const result=advanceCampusActivity(state,activity,campusActivityStep(activity));state=result.state;activity=result.accepted?result.activity:null;$('activity').textContent=activity&&!activity.finished?campusActivityStep(activity):'Start activity';status(result.accepted?(activity.finished?' • Practice completed.':' • '+activity.title):' • Return to the activity location.');};
$('goal').onclick=()=>{if(avatar.position.distanceTo(target)>.15)return;const old=state;state=completeRealityGoal(state);status(old===state&&nextGoal(state)?' • Move closer.':'')};
document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>move(...b.dataset.d.split(',').map(Number)));
document.addEventListener('keydown',e=>{if(['INPUT','SELECT','BUTTON','TEXTAREA'].includes(e.target.tagName))return;const d={ArrowUp:[0,-3],ArrowDown:[0,3],ArrowLeft:[-3,0],ArrowRight:[3,0]}[e.key];if(d){e.preventDefault();move(...d)}});
let last=performance.now(),phase=0;
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;const delta=target.clone().sub(avatar.position),dist=delta.length();if(dist>.001){avatar.position.addScaledVector(delta,Math.min(1,dt*9/dist));avatar.rotation.y=heading;phase+=dt*13;}
 const swing=dist>.02?Math.sin(phase)*.55:0;legs[0].rotation.x=swing;legs[1].rotation.x=-swing;arms[0].rotation.x=-swing;arms[1].rotation.x=swing;
 camera.position.set(avatar.position.x+12,avatar.position.y+15,avatar.position.z+18);camera.lookAt(avatar.position.x,1,avatar.position.z);renderer.render(scene,camera);requestAnimationFrame(frame)}
rebuild();requestAnimationFrame(frame);
