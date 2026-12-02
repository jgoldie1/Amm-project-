import {compileGeoGlb} from './quantumGeoGlb.mjs';
// Bounding-box approximation only; preserve source and explicitly report limitations.
export function compileFootprintCollection({origin,collection,source,defaultHeight=9}){
 if(!source||typeof source.name!=='string'||!source.name.trim()||typeof source.license!=='string'||!source.license.trim())throw Error('Source and license required');
 if(collection?.type!=='FeatureCollection'||!Array.isArray(collection.features)||collection.features.length>10000)throw Error('Invalid collection');
 if(!Number.isFinite(defaultHeight)||defaultHeight<=0||defaultHeight>1000)throw Error('Invalid default height');
 const buildings=[],rejected=[];let estimatedHeights=0;
 for(const [i,f] of collection.features.entries()){
 const ring=f?.geometry?.type==='Polygon'&&f.geometry.coordinates?.length===1?f.geometry.coordinates[0]:null;
 if(!Array.isArray(ring)||ring.length<4||ring.length>10000||!ring.every(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Math.abs(p[0])<=180&&Number.isFinite(p[1])&&Math.abs(p[1])<85)||ring[0][0]!==ring.at(-1)[0]||ring[0][1]!==ring.at(-1)[1]){rejected.push(i);continue}
 let west=Infinity,east=-Infinity,south=Infinity,north=-Infinity;for(const [lng,lat] of ring){west=Math.min(west,lng);east=Math.max(east,lng);south=Math.min(south,lat);north=Math.max(north,lat)}
 const lat=(south+north)/2,lng=(west+east)/2,width=(east-west)*111319.49*Math.cos(origin.lat*Math.PI/180),depth=(north-south)*111319.49;
 const supplied=f.properties?.height;const known=typeof supplied==='number'&&Number.isFinite(supplied)&&supplied>0&&supplied<=1000;
 const height=known?supplied:defaultHeight;
 if(![width,depth].every(v=>v>0&&v<=1000)){rejected.push(i);continue}
 if(!known)estimatedHeights++;
 buildings.push({lat,lng,width,depth,height});
 }
 if(!buildings.length)throw Error('No supported footprints');
 return {glb:compileGeoGlb({origin,buildings}),manifest:{source:{name:source.name,license:source.license},origin,accepted:buildings.length,rejected,estimatedHeights,geometry:'bounding-box-approximation',productionCertified:false}};
}
