// Bounded district geometry intake; local WGS84 GeoJSON, no network or publication.
import {createHash} from 'node:crypto'
const finite=x=>typeof x==='number'&&Number.isFinite(x)
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
export function planGeoDistrict({cityId,origin,roads,buildings,sources}={}){
 if(!/^[a-z][a-z0-9-]{0,39}$/.test(cityId||'')||!Array.isArray(origin)||origin.length!==2||!origin.every(finite)||Math.abs(origin[0])>180||Math.abs(origin[1])>80)throw Error('Invalid district origin')
 if(!Array.isArray(sources)||sources.length!==2||!['roads','buildings'].every(kind=>sources.some(s=>s.kind===kind&&typeof s.url==='string'&&s.url.startsWith('https://')&&typeof s.license==='string'&&s.license.trim()&&typeof s.reviewRef==='string'&&s.reviewRef.trim()&&/^\d{4}-\d{2}-\d{2}$/.test(s.retrievedDate))))throw Error('Reviewed source metadata required')
 const scale=6371008.8*Math.PI/180,cos=Math.cos(origin[1]*Math.PI/180)
 let vertices=0
 function project(p){
  if(!Array.isArray(p)||p.length!==2||!p.every(finite)||Math.abs(p[0])>180||Math.abs(p[1])>90)throw Error('Invalid WGS84 coordinate')
  const x=(p[0]-origin[0])*scale*cos,z=-(p[1]-origin[1])*scale
  if(Math.abs(x)>1500||Math.abs(z)>1500||++vertices>50000)throw Error('District bounds exceeded')
  return [x,z].map(v=>Math.round(v*1000)/1000)
 }
 function features(fc){if(fc?.type!=='FeatureCollection'||!Array.isArray(fc.features)||!fc.features.length||fc.features.length>2000)throw Error('Invalid feature collection');return fc.features}
 const roadPaths=[],footprints=[],unsupported={roads:0,buildings:0}
 for(const f of features(roads)){
  const g=f.geometry
  if(!g||!['LineString','MultiLineString'].includes(g.type)){unsupported.roads++;continue}
  for(const line of g.type==='LineString'?[g.coordinates]:g.coordinates){
   if(!Array.isArray(line)||line.length<2)throw Error('Invalid road')
   const points=line.map(project);if(points.some((p,i)=>i>0&&p[0]===points[i-1][0]&&p[1]===points[i-1][1]))throw Error('Degenerate road')
   roadPaths.push({points,widthMeters:8,widthEstimated:true})
  }
 }
 for(const f of features(buildings)){
  const g=f.geometry
  if(!g||!['Polygon','MultiPolygon'].includes(g.type)){unsupported.buildings++;continue}
  for(const polygon of g.type==='Polygon'?[g.coordinates]:g.coordinates){
   if(!Array.isArray(polygon)||!polygon.length)throw Error('Invalid footprint')
   if(polygon.length!==1){unsupported.buildings++;continue} // preserve omission rather than fill courtyard
   const ring=polygon[0]
   if(!Array.isArray(ring)||ring.length<4||JSON.stringify(ring[0])!==JSON.stringify(ring.at(-1)))throw Error('Unclosed footprint')
   const points=ring.slice(0,-1).map(project)
   const area=Math.abs(points.reduce((sum,p,i)=>{const q=points[(i+1)%points.length];return sum+p[0]*q[1]-q[0]*p[1]},0))/2
   if(area<1)throw Error('Degenerate footprint')
   footprints.push({points,heightMeters:8,heightEstimated:true})
  }
 }
 if(!roadPaths.length||!footprints.length)throw Error('Road and footprint geometry required')
 return {schema:'tryamm.global-builder.geo-intake.v1',cityId,origin,sourceDigests:{roads:digest(roads),buildings:digest(buildings)},sources,roadPaths,footprints,unsupported,geometryOnly:true,productionCertified:false,publishAuthority:false,realWorldAccuracyVerified:false,playableCityVerified:false}
}
