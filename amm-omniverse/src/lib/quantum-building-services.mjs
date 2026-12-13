// Synthetic simulation graph only. Not MEP sizing, structural design, or code compliance.
const services=Object.freeze(['cold-water','hot-water','sanitary-drain','storm-drain','electrical','hvac','fire-alarm','sprinkler','communications','security']);
export const BUILDING_SERVICE_TYPES=services;
export function compileBuildingServices(project){
 if(project?.source!=='TRYAMM_SYNTHETIC'||!Array.isArray(project.parts)||project.parts.length>2000)throw new Error('Invalid synthetic property');
 const nodes=[],links=[],buildings=[];
 const add=(id,kind,building,floor,extra={})=>{nodes.push({id,kind,building,floor,...extra});return id;};
 const link=(from,to,kind)=>links.push({from,to,kind});
 for(const building of ['west','east']){
  const slabs=project.parts.filter(p=>p.kind==='slab'&&new RegExp('^'+building+'-floor-[0-4]$').test(p.id)).sort((a,b)=>Number(a.id.split('-').at(-1))-Number(b.id.split('-').at(-1)));
  if(!slabs.length||slabs.length>5||slabs.some((s,i)=>s.id!==building+'-floor-'+i||![s.x,s.y,s.z,s.w,s.d].every(Number.isFinite)||Math.abs(s.y-(i*3.4+.12))>1e-6))throw new Error('Invalid floor stack');
  const floors=slabs.length;
  const outside=add(building+'-outside','exterior',building,null);
  const plant=Object.fromEntries(services.map(kind=>[kind,add(building+'-'+kind+'-source',kind+'-source',building,null)]));
  const previous={},circulation=[];
  for(let f=0;f<floors;f++){
   const lobby=add(building+'-lobby-'+f,'floor-lobby',building,f);
   const stairsA=add(building+'-stairs-a-'+f,'stair-landing',building,f);
   const stairsB=add(building+'-stairs-b-'+f,'stair-landing',building,f);
   const elevator=add(building+'-elevator-'+f,'elevator-stop',building,f);
   for(const stop of [stairsA,stairsB,elevator])link(lobby,stop,'circulation');
   if(f===0){link(outside,stairsA,'exit-route');link(outside,stairsB,'exit-route');link(outside,lobby,'entrance');}
   else {
    link(circulation[f-1].stairsA,stairsA,'stairs');
    link(circulation[f-1].stairsB,stairsB,'stairs');
    link(circulation[f-1].elevator,elevator,'elevator');
   }
   circulation.push({lobby,stairsA,stairsB,elevator});
   for(const kind of services){
    const riser=add(building+'-'+kind+'-riser-'+f,kind+'-riser',building,f);
    const endpoint=add(building+'-'+kind+'-floor-'+f,kind+'-endpoint',building,f);
    const drain=kind==='sanitary-drain'||kind==='storm-drain';
    const upstream=previous[kind]??plant[kind];
    if(drain){link(endpoint,riser,kind);link(riser,upstream,kind);}
    else {link(upstream,riser,kind);link(riser,endpoint,kind);}
    previous[kind]=riser;
   }
  }
  buildings.push({id:building,floors,circulation});
 }
 return {schema:'tryamm.building-services.v1',source:'TRYAMM_SYNTHETIC',buildings,nodes,links,engineeringApproved:false,geometryVerified:false,gameplayVerified:false,publishApproved:false};
}
