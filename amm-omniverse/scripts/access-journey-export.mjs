import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
import {district} from '../src/runtime/AccessJourney.mjs'
const dir='public/generated-assets/global-builder/'
const rows=JSON.parse(await readFile(dir+'verified.json','utf8'))
const data=[]
for(const row of rows){
 if(row.passed!==true||!/^[a-z0-9-]+$/.test(row.id))throw Error('Unverified district')
 const m=JSON.parse(await readFile(dir+row.id+'/manifest.json','utf8'))
 if(m.geometry.sha256!==row.sha256||m.cityId!==row.id)throw Error('Stale district')
 district(m)
 data.push({cityId:m.cityId,cityName:m.cityName,geometry:{sha256:row.sha256},buildings:m.buildings})
}
const js=(await build({entryPoints:['src/runtime/AccessJourney.mjs'],write:false,bundle:true,format:'iife',globalName:'Journey',target:'es2020'})).outputFiles[0].text
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>StreetVerse • Step-free missions</title>
<style>body{margin:0;background:#071623;color:#f1f8fa;font:18px/1.55 system-ui}main{margin:auto;max-width:500px;padding:8vh 22px}h1{font-size:38px;line-height:1.08}small{letter-spacing:2px;color:#67e8ca}select,button{font:inherit;border:1px solid #497289;border-radius:13px;background:#193950;color:white;min-height:56px}main button,main select{display:block;width:100%;margin:12px 0;padding:12px}main button{background:#69ebcb;color:#0a2c34;font-weight:800}aside{color:#acc9da;font-size:15px}</style>
<main><small>TRYAMM / STREETVERSE</small><h1>Step-free missions</h1><p>Ride the shuttle, take the lift and help local shops. Each district has 16 errands.</p>
<label for="choose">District</label><select id="choose"></select><button id="start">Start or resume</button>
<aside>Use one large button for every action. Tap it again to pause. Choose Instant to skip animations. Exit returns here. This is a fictional 2D preview with local saves and no payments.</aside></main>
<script>${js}
const cities=${JSON.stringify(data).replaceAll('<','\\u003c')}
const pick=document.getElementById('choose'),start=document.getElementById('start')
for(const m of cities)pick.add(new Option(m.cityName,m.cityId))
start.onclick=()=>{
 const dialog=document.createElement('dialog')
 dialog.id='access-trip'
 document.body.appendChild(dialog)
 Journey.installJourney(dialog,cities[pick.selectedIndex],()=>start.focus())
}
</script></html>`
await writeFile(process.argv[2]||'StreetVerse-Step-Free.html',html)
