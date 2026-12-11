// Convert independently licensed WGS84 building footprints to a bounded local metric plan.
// This is an import foundation, not a survey, GLB exporter or certified digital twin.
const R=6378137;
const rad=Math.PI/180;
const validPoint=p=>Array.isArray(p)&&p.length>=2&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=180&&Math.abs(p[1])<=85;
export function geographicFootprintPlan(collection,{origin,source,acquiredOn,maxRadius=1500}={}){
 if(!validPoint(origin)||!Number.isFinite(maxRadius)||maxRadius<=0||maxRadius>5000)throw Error('Invalid local projection bounds');
 if(typeof source!=='string'||!source.trim()||!/^\d{4}-\d{2}-\d{2}$/.test(acquiredOn||''))throw Error('Source and acquisition date required');
 if(collection?.type!=='FeatureCollection'||!Array.isArray(collection.features)||collection.features.length>10000)throw Error('Invalid footprint collection');
 const project=p=>{
  if(!validPoint(p))throw Error('Invalid WGS84 point');
  const x=(p[0]-origin[0])*rad*R*Math.cos(origin[1]*rad),z=-(p[1]-origin[1])*rad*R;
  if(Math.hypot(x,z)>maxRadius)throw Error('Footprint outside local bounds');
  return [x,z];
 };
 const ids=new Set();
 const buildings=collection.features.map((feature,i)=>{
  const id=String(feature.id??feature.properties?.id??i);
  if(ids.has(id))throw Error('Duplicate footprint ID');ids.add(id);
  const g=feature.geometry;
  const polygons=g?.type==='Polygon'?[g.coordinates]:g?.type==='MultiPolygon'?g.coordinates:null;
  if(!Array.isArray(polygons)||!polygons.length)throw Error('Unsupported footprint geometry');
  const rings=polygons.map(poly=>{
   if(!Array.isArray(poly)||!poly.length)throw Error('Missing polygon rings');
   return poly.map(ring=>{
    if(!Array.isArray(ring)||ring.length<4||ring.length>10000)throw Error('Invalid polygon ring');
    if(!validPoint(ring[0])||!validPoint(ring.at(-1))||ring[0][0]!==ring.at(-1)[0]||ring[0][1]!==ring.at(-1)[1])throw Error('Unclosed polygon ring');
    const points=ring.map(project);
    const area=points.slice(1).reduce((a,p,j)=>a+points[j][0]*p[1]-p[0]*points[j][1],0)/2;
    if(Math.abs(area)<.01)throw Error('Degenerate footprint');
    return points;
   });
  });
  const h=feature.properties?.heightMeters;
  const supplied=typeof h==='number'&&Number.isFinite(h)&&h>0&&h<=500;
  return {id,polygons:rings,heightMeters:supplied?h:9,heightStatus:supplied?'source-supplied-unverified':'estimated',interiorStatus:'not-modeled'};
 });
 return {schema:'tryamm.geographic-footprint-plan.v1',source,acquiredOn,origin:[origin[0],origin[1]],projection:'local equirectangular approximation, meters, north negative Z',buildings,productionCertified:false,publishAuthority:false,exactDigitalTwin:false};
}
