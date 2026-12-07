import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {compileBusinessWorld,buildBusinessWorldGlb} from '../api/_lib/business-world-builder.js';
const catalog=JSON.parse(readFileSync(new URL('../docs/internal/business-world-catalog.json',import.meta.url),'utf8'));
const html=readFileSync(new URL('../public/tryamm-native-world-viewer.html',import.meta.url),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const buffer=buildBusinessWorldGlb(compileBusinessWorld(catalog.entries.find(e=>e.id==='bj-frances')));
const ab=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
function load(){
 const nodes=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],{textContent:'',disabled:false,files:[]}]));
 const commands=[];const ctx={clearRect(){commands.length=0},beginPath(){},moveTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));commands.push([x,y])},lineTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));commands.push([x,y])},closePath(){},fill(){},stroke(){}};
 nodes.get('view').getContext=()=>ctx;
 runInNewContext(script,{document:{getElementById:id=>nodes.get(id)},DataView,TextDecoder,Uint8Array},{timeout:1000});
 const open=b=>{nodes.get('file').files=[{size:b.byteLength,arrayBuffer:async()=>ab(b)}];return nodes.get('file').onchange()};
 return {nodes,commands,open,click:id=>nodes.get(id).onclick(),status:()=>nodes.get('status').textContent};
}
test('generated mansion GLB opens and traverses all 53 rooms with finite rendered coordinates',async()=>{
 const v=load();await v.open(buffer);assert.match(v.status(),/Grand lobby.*1 of 53/);assert.ok(v.commands.length>0);assert.equal(v.nodes.get('prev').disabled,true);
 for(let i=2;i<=53;i++){v.click('next');assert.ok(v.status().endsWith(i+' of 53'));assert.ok(v.commands.length>0);}
 assert.equal(v.nodes.get('next').disabled,true);v.click('next');assert.match(v.status(),/53 of 53/);
 for(let i=52;i>=1;i--){v.click('prev');assert.ok(v.status().endsWith(i+' of 53'));}
 const original=JSON.stringify(v.commands);v.click('right');assert.notEqual(JSON.stringify(v.commands),original);v.click('reset');assert.equal(JSON.stringify(v.commands),original);
});
test('malformed GLB clears previous model and disables navigation',async()=>{
 const v=load();await v.open(buffer);const bad=Buffer.from(buffer);bad.writeUInt32LE(0,0);await v.open(bad);
 assert.match(v.status(),/Unable to display: Invalid GLB header/);assert.equal(v.commands.length,0);assert.equal(v.nodes.get('next').disabled,true);assert.equal(v.nodes.get('prev').disabled,true);
});
test('stale asynchronous load cannot overwrite newer successful load',async()=>{
 const v=load();let finish;v.nodes.get('file').files=[{size:buffer.length,arrayBuffer:()=>new Promise(r=>{finish=r})}];const pending=v.nodes.get('file').onchange();
 await v.open(buffer);v.click('next');finish(ab(buffer));await pending;assert.match(v.status(),/2 of 53/);
});

test('one-handed walker crosses the lobby doorway, blocks exterior escape and resets',async()=>{const v=load();await v.open(buffer);assert.match(v.nodes.get('walk-status').textContent,/Position reset/);for(let i=0;i<13;i++)v.click('walk-east');assert.match(v.status(),/2 of 53/);v.click('walk-spawn');assert.match(v.status(),/1 of 53/);for(let i=0;i<20;i++)v.click('walk-west');assert.match(v.nodes.get('walk-status').textContent,/Blocked/);assert.match(v.status(),/1 of 53/);});
