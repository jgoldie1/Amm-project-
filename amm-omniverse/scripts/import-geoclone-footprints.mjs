import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import path from 'node:path'
import {geographicFootprintPlan} from './geographic-footprint-plan.mjs'
const [input,output,source,acquiredOn,lon,lat]=process.argv.slice(2)
if(!input||!output||!source||!acquiredOn||!lon||!lat)throw Error('Usage: node import-geoclone-footprints.mjs input.geojson output-dir source date lon lat')
const bytes=await readFile(input)
if(bytes.length>25*1024*1024)throw Error('Input exceeds 25 MiB; split into smaller tiles')
const collection=JSON.parse(bytes)
const normalized={...collection,features:collection.features?.map(f=>({...f,properties:{...f.properties,heightMeters:f.properties?.heightMeters??f.properties?.height}}))}
const plan=geographicFootprintPlan(normalized,{origin:[Number(lon),Number(lat)],source,acquiredOn,maxRadius:1500})
if(!plan.buildings.length)throw Error('Empty building tile')
await mkdir(output,{recursive:true})
await writeFile(path.join(output,'footprint-plan.json'),JSON.stringify({...plan,inputSha256:createHash('sha256').update(bytes).digest('hex'),licenseReviewRequired:true},null,2)+'\n',{flag:'wx'})
console.log('Imported '+plan.buildings.length+' footprints into a local metric plan; not published.')
