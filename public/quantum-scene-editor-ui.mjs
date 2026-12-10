import {previewScene} from './quantum-scene-editor.mjs';
const by=id=>document.getElementById(id);
const base={districtId:'studio-preview'};
let edits=[],scene=previewScene(base);
const select=by('building');
for(const b of scene.buildings){const option=document.createElement('option');option.value=b.id;option.textContent=b.id;select.append(option);}
function sync(){const b=scene.buildings.find(b=>b.id===select.value);by('x').value=b.x;by('z').value=b.z;}
function draw(){const svg=by('scene');svg.replaceChildren();for(const [items,color] of [[scene.roads,'#65727d'],[scene.buildings,'#68b9b0']])for(const item of items){const rect=document.createElementNS('http://www.w3.org/2000/svg','rect');for(const [k,v] of Object.entries({x:item.x-item.width/2,y:item.z-item.depth/2,width:item.width,height:item.depth,fill:color,stroke:item.id===select.value?'white':'none','stroke-width':0.7}))rect.setAttribute(k,String(v));svg.append(rect);}}
select.addEventListener('change',()=>{sync();draw();});
by('edit').addEventListener('submit',e=>{e.preventDefault();const next=[...edits,{id:select.value,x:by('x').valueAsNumber,z:by('z').valueAsNumber}];try{scene=previewScene({...base,edits:next});edits=next;draw();by('status').textContent='Position accepted.';}catch{by('status').textContent='Position rejected or edit limit reached. Scene unchanged.';sync();}});
by('reset').addEventListener('click',()=>{edits=[];scene=previewScene(base);sync();draw();by('status').textContent='Scene reset.';});
sync();draw();
