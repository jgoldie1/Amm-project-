import {startReality,moveReality,nextGoal,completeRealityGoal} from './QuantumRealityBuilder.mjs';
const $=id=>document.getElementById(id),canvas=$('scene'),ctx=canvas.getContext('2d');
let state=startReality();
const project=(x,z,h=0)=>[360+(x-z)*1.75,240+(x+z)*0.95-h];
function polygon(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
function block(z){const x=z.x-z.w/2,y=z.z-z.d/2,w=z.w,d=z.d,h=['track','soccer','park'].includes(z.id)?1:25;
const corners=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]],b=corners.map(([a,b])=>project(a,b)),t=corners.map(([a,b])=>project(a,b,h));
polygon([b[1],b[2],t[2],t[1]],'#56677c');polygon([b[2],b[3],t[3],t[2]],'#394c62');polygon(t,nextGoal(state)===z.id?'#f4cb64':h===1?'#78ad77':'#b1c3d3');
const [px,py]=project(z.x,z.z,h+5);ctx.fillStyle='#111827';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText(z.id,px,py)}
function render(){ctx.clearRect(0,0,720,480);polygon([project(-85,-85),project(85,-85),project(85,85),project(-85,85)],'#77907a');const entities=[...state.zones,{id:'player',...state.position}].sort((a,b)=>a.x+a.z-b.x-b.z);for(const z of entities){if(z.id!=='player'){block(z);continue}const [x,y]=project(z.x,z.z);ctx.fillStyle='#192638';ctx.beginPath();ctx.ellipse(x,y,9,4,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#c4a4ff';ctx.fillRect(x-5,y-20,10,17);ctx.fillStyle='#f2c6a0';ctx.beginPath();ctx.arc(x,y-24,6,0,Math.PI*2);ctx.fill()}$('status').textContent=(nextGoal(state)?'Next destination: '+nextGoal(state):'All missions completed')+' • XP '+state.xp+(state.company?' • '+state.company.owner+' — owner • '+state.fictionalCredits+' simulated credits':'');}
function move(dx,dz){state=moveReality(state,dx,dz);render()}
$('reset').onclick=()=>{state=startReality($('world').value,$('role').value);render()};
$('goal').onclick=()=>{const before=state;state=completeRealityGoal(state);render();if(before===state&&nextGoal(state))$('status').textContent+=' • Move closer to the destination.'};
document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>move(...b.dataset.d.split(',').map(Number)));
document.addEventListener('keydown',e=>{if(['INPUT','SELECT','BUTTON','TEXTAREA'].includes(e.target.tagName))return;const d={ArrowUp:[0,-3],ArrowDown:[0,3],ArrowLeft:[-3,0],ArrowRight:[3,0]}[e.key];if(d){e.preventDefault();move(...d)}});render();
