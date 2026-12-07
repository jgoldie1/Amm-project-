import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../public/bj-frances-creator-mansion.html',import.meta.url),'utf8');
const catalog=JSON.parse(readFileSync(new URL('../docs/internal/business-world-catalog.json',import.meta.url),'utf8'));
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function load(storage=new Map()){
 const nodes=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],{textContent:'',disabled:false}]));
 for(const m of html.matchAll(/<select id="([^"]+)">([\s\S]*?)<\/select>/g)){
  const n=nodes.get(m[1]);n.options=[...m[2].matchAll(/<option>([^<]+)<\/option>/g)].map(x=>({text:x[1]}));n.selectedIndex=0;
  Object.defineProperty(n,'value',{get(){return this.options[this.selectedIndex]?.text}});
 }
 nodes.get('floor-map').children=[];nodes.get('floor-map').appendChild=function(b){this.children.push(b)};
 const localStorage={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null};
 runInNewContext(script,{document:{getElementById:id=>nodes.get(id),createElement:()=>({style:{},attributes:{},setAttribute(k,v){this.attributes[k]=v}})},localStorage},{timeout:1000});
 return {nodes,storage,click:id=>nodes.get(id).onclick(),select:(id,i)=>{nodes.get(id).selectedIndex=i},status:id=>nodes.get(id).textContent};
}
test('website room catalog matches geometry catalog and all rooms traverse',()=>{
 const a=load();assert.deepEqual(a.nodes.get('room').options.map(x=>x.text),catalog.entries.find(x=>x.id==='bj-frances').mansionRooms);
 assert.equal(a.nodes.get('room-prev').disabled,true);
 for(let i=1;i<53;i++){a.click('room-next');assert.equal(a.nodes.get('room').selectedIndex,i);}
 assert.equal(a.nodes.get('room-next').disabled,true);
 a.click('room-next');assert.equal(a.nodes.get('room').selectedIndex,52);
 for(let i=51;i>=0;i--){a.click('room-prev');assert.equal(a.nodes.get('room').selectedIndex,i);}
 assert.equal(a.nodes.get('room-prev').disabled,true);
});
test('position persists across reload and malformed checkpoints fail closed',()=>{
 const a=load();a.select('room',42);a.click('enter');a.click('room-save');
 const b=load(a.storage);b.click('room-restore');assert.equal(b.nodes.get('room').selectedIndex,42);
 b.click('room-home');assert.equal(b.nodes.get('room').selectedIndex,0);
 const key=[...a.storage.keys()][0];a.storage.set(key,JSON.stringify({schema:1,count:53,index:999,label:'bad'}));
 b.click('room-restore');assert.equal(b.nodes.get('room').selectedIndex,0);assert.match(b.status('checkpoint-status'),/No compatible/);
});
test('podcast, avatar, campus and sample cart execute without actual transactions',()=>{
 const a=load();a.click('pod-plan');assert.match(a.status('pod-status'),/LOCAL EPISODE OUTLINE/);
 a.select('body',1);a.click('create');assert.match(a.status('brief'),/Female/);
 a.click('campus-enter');assert.match(a.status('campus-status'),/FICTIONAL CAMPUS ACTIVITY/);
 for(let i=0;i<25;i++)a.click('store-add');
 assert.equal(a.status('cart-status').split('\n').length,21);
 a.click('store-clear');assert.match(a.status('cart-status'),/empty/);
});

test('interactive floorplan selects rooms and stays synchronized',()=>{const a=load();const buttons=a.nodes.get('floor-map').children;assert.equal(buttons.length,53);assert.equal(buttons[0].attributes['aria-pressed'],'true');buttons[25].onclick();assert.equal(a.nodes.get('room').selectedIndex,25);assert.equal(buttons[25].attributes['aria-pressed'],'true');a.click('room-next');assert.equal(buttons[25].attributes['aria-pressed'],'false');assert.equal(buttons[26].attributes['aria-pressed'],'true');});
