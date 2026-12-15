// Original TRYAMM conceptual world generator; no external runtime dependencies.
export function generateWorld({blocks=3,seed=1}={}) {
 if(!Number.isInteger(blocks)||blocks<1||blocks>8||!Number.isInteger(seed)||seed<0||seed>0xffffffff) throw new RangeError('Invalid world parameters');
 let state=seed>>>0; const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const buildings=[]; const roads=[]; const span=blocks*20;
 for(let i=0;i<=blocks;i++){roads.push({x:i*20,z:span/2,w:4,d:span+4});roads.push({x:span/2,z:i*20,w:span+4,d:4})}
 for(let x=0;x<blocks;x++)for(let z=0;z<blocks;z++)for(let i=0;i<2;i++) buildings.push({id:`b-${x}-${z}-${i}`,x:x*20+6+i*8,z:z*20+10,w:6,d:12,h:4+Math.floor(random()*17)});
 return {schema:'tryamm.native-world.v1',seed,blocks,span,buildings,roads,conceptual:true,productionAccepted:false};
}
export function toOBJ(world){
 if(!world||world.schema!=='tryamm.native-world.v1')throw new TypeError('Invalid world');
 // Reconstruct from bounded parameters instead of trusting imported geometry.
 const w=generateWorld({blocks:world.blocks,seed:world.seed});let n=1;const lines=['# TRYAMM original conceptual world'];
 for(const b of [...w.roads.map((r,i)=>({...r,id:`road-${i}`,h:0.1})),...w.buildings]){
  lines.push(`o ${b.id}`);const x=b.x-b.w/2,z=b.z-b.d/2,X=x+b.w,Z=z+b.d;
  for(const v of [[x,0,z],[X,0,z],[X,0,Z],[x,0,Z],[x,b.h,z],[X,b.h,z],[X,b.h,Z],[x,b.h,Z]])lines.push('v '+v.join(' '));
  for(const f of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])lines.push('f '+f.map(i=>n+i).join(' '));n+=8;
 }
 return lines.join('\n')+'\n';
}
