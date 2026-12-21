import {CHICAGO_WEST_SIDE_FORGE_CELLS as cells} from "../src/game/forger/StreetVerseWorldForger.ts"
import {planPreview} from './global-builder-preview.mjs'
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const out='public/chicago77/', index=[]
fs.mkdirSync(out,{recursive:true})
import {CHICAGO_77_NAMES} from '../src/config/streetverseCommunitySlices.ts'
const areas=CHICAGO_77_NAMES.map((name,i)=>({number:i+1,name,id:'chicago-'+name.toLowerCase().replaceAll("'",'').replace(/[^a-z0-9]+/g,'-')}))
for(const {name,id,number} of areas){
 const scene=new T.Scene(),plan=planPreview('chicago')
 const anchors=[...new Set(cells.filter(c=>'chicago-'+c.id===id||(number===28&&c.id==='circle-park-abla')).flatMap(c=>c.anchors))];scene.name=id;scene.userData={name,number,anchors,realWorldReconstruction:false,productionCertified:false}
 const cube=new T.BoxGeometry(),materials=new Map()
 function box(label,pos,size,color){
 if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color}))
 const m=new T.Mesh(cube,materials.get(color));m.position.set(...pos);m.scale.set(...size);m.name=label;scene.add(m)
 }
 box('ground',[0,-.15,0],[120,.3,120],0x709160)
 for(const r of plan.roads)box('road',r.position,r.size,0x374352)
 for(let i=-57;i<=57;i+=6){
 box('lane',[i,.05,0],[3,.01,.17],0xffcb57);box('lane',[0,.05,i],[.17,.01,3],0xffcb57)
 }
 let seed=number*12345,rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 for(const b of plan.buildings){
 const [x,,z]=b.position,n=2+Math.floor(rand()*(number===32?14:5)),h=n*3,w=12+rand()*5,d=13+rand()*4
 box('sidewalk',[x,.08,z],[21,.16,21],0xb6b5ab)
 box(b.id,[x,h/2,z],[w,h,d],[0x933f32,0xb27051,0x655354,0x628090][Math.floor(rand()*4)])
 box('cornice',[x,h,z],[w+.5,.42,d+.5],0xd5c4a4)
 for(let j=0;j<n;j++)for(let dir of [-1,1]){
 box('windows',[x,1.95+j*3,z+dir*d/2],[w-2,1.28,.1],0x264862)
 box('windows',[x+dir*w/2,1.95+j*3,z],[.1,1.28,d-2],0x264862)
 }
 for(let k=-1;k<2;k++)box('pier',[x+k*w*.29,h/2,z],[.55,h,d+.18],0xd5c4a4)
 box('door',[x,1.36,z-Math.sign(z)*d/2],[2,2.72,.4],0x162634)
 box('awning',[x,2.9,z-Math.sign(z)*(d/2+.7)],[5,.23,2],0x13877b)
 }
 const data=await new GLTFExporter().parseAsync(scene,{binary:true})
 const loaded=(await new GLTFLoader().parseAsync(data,'')).scene
 if(loaded.children.length!==scene.children.length||!new T.Box3().setFromObject(loaded).containsPoint(new T.Vector3(0,0,0)))throw Error(id)
 fs.writeFileSync(out+id+'.glb',Buffer.from(data))
 index.push({anchors,number,id,name,sha256:createHash('sha256').update(Buffer.from(data)).digest('hex'),meshes:loaded.children.length,synthetic:true})
}
if(new Set(index.map(i=>i.sha256)).size!==77 || new Set(index.map(i=>i.id)).size!==77)throw Error('registry')
fs.writeFileSync(out+'index.json',JSON.stringify(index,null,2))
console.log(index.length,'GLBs reloaded')
const {build}=await import('vite')
const result=await build({configFile:false,publicDir:false,logLevel:'error',build:{write:false,lib:{entry:'scripts/view77.js',name:'Chicago77',formats:['iife']}}})
const js=(Array.isArray(result)?result[0]:result).output.find(x=>x.type==='chunk').code
fs.writeFileSync(out+'atlas.js',js)
fs.writeFileSync(out+'index.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Chicago 77 · StreetVerse</title>
<style>body{margin:0;background:#0a1c28;color:white;font:16px system-ui}header,footer{position:fixed;left:4%;right:4%;padding:12px;background:#092232ed;border-radius:16px}header{top:3%}footer{bottom:3%;text-align:center}select{width:100%;padding:12px;border-radius:10px;font-size:17px;margin-top:6px}a,output{color:#91f6d0}a{display:block;padding:10px}small{display:block}</style>
<header>STREETVERSE / CHICAGO 77<select aria-label="Community area"></select></header><footer><output aria-live="polite"></output><a target="_blank" rel="noopener noreferrer">Open Google Maps ↗</a><small>Fictional layout · Drag to orbit · Pinch to zoom · Close tab to return</small></footer>
<script>window.districts=${JSON.stringify(index)}</script><script src="atlas.js"></script></html>`)
