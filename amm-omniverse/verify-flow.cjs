const assert=require('node:assert/strict'),fs=require('node:fs'),T=require('three'),esbuild=require('esbuild')
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server')
global.window=new EventTarget()
function build(path){
 const output=esbuild.buildSync({entryPoints:['src/'+path],write:false,platform:'node',external:['three','react'],jsx:'automatic',bundle:true}).outputFiles[0].text
 const m={exports:{}};new Function('module','exports','require',output)(m,m.exports,require);return m.exports
}
const device=build('components/StreetVerseDeviceLiveCertificationHUD.tsx').default
for(const search of ['','?accept=1','?diagnostics=1']){
 window.location={search};assert.equal(renderToStaticMarkup(React.createElement(device)).includes('LIVE TEST'),search==='?diagnostics=1')
}
const campus=build('components/StreetVerseGreenvilleBirthdayHUD.tsx').default
const html=renderToStaticMarkup(React.createElement(campus))
assert.match(html,/Campus mission/);assert.doesNotMatch(html,/START \/ FOCUS/)
console.log('PASS default, acceptance, diagnostics and compact campus render')
const world=fs.readFileSync('src/components/StreetVerseMobileWorld.tsx','utf8')
const next=world.match(/const nextChicagoStop=\(\)=>.*$/m)[0]
const fn=new Function('greenvilleBirthdayMode','missionDefs','reachedMissionCheckpoints',next+';return nextChicagoStop()')
const stops=[...world.matchAll(/\{id:'(studio|market|river|stage)',label:'([^']+)'/g)].map(m=>({id:m[1],label:m[2]}))
assert.deepEqual(stops.map(x=>x.id),['studio','market','river','stage'])
const done=new Set()
for(const stop of stops){assert.equal(fn(true,stops,done),undefined);assert.equal(fn(false,stops,done),stop);done.add(stop.id)}
assert.equal(fn(false,stops,done),undefined)
console.log('PASS ordered Chicago stops and campus isolation')
const insects=build('runtime/StreetVerseInsectEcologyRuntime.ts').createStreetVerseInsectEcology
const animals=build('runtime/StreetVerseRodentRuntime.ts').createStreetVerseRodentRuntime
const scene=new T.Scene()
for(const [create,focus,hour] of [[insects,[-35,35],12],[insects,[-20,58],23],[insects,[5,63],12],[animals,[5,54],12],[animals,[15,51],23]]){
 const rig=create(scene),batch=scene.getObjectByName('StreetVerse articulated wildlife')
 const pos=new T.Vector3(focus[0],0,focus[1]);let initial
 for(let i=0;i<300;i++){
  rig.tick(i*40,pos,hour)
  assert(batch.count>0&&batch.count<=512)
  const values=batch.instanceMatrix.array.subarray(0,batch.count*16)
  assert(values.every(Number.isFinite))
  if(i===0)initial=values.slice()
  if(i===100)assert.notDeepEqual(initial,values)
 }
 rig.tick(0,new T.Vector3(100,0,100),hour);assert.equal(batch.count,0)
 rig.dispose();assert.equal(scene.children.length,0)
}
console.log('PASS 1500 wildlife frames, activity, finite transforms, range and cleanup')
{
const shuttle=build('runtime/StreetVerseShuttle.ts')
const {shuttleAt,landing,stops,platformZ}=shuttle
assert.equal(landing(0,()=>false),null)
assert.deepEqual(landing(1,x=>x===25),{x:25,z:platformZ})
assert.equal(shuttleAt(5999).station,0)
assert.equal(shuttleAt(6000).station,-1)
assert.equal(shuttleAt(11000).x,0)
assert.equal(shuttleAt(16000).station,1)
assert.equal(shuttleAt(32000).station,0)
const block=world.slice(world.indexOf('  let aboard=false'),world.indexOf('  const enterVehicle='))
const js=esbuild.transformSync(block,{loader:'ts',target:'es2022'}).code
function trip(start,blocked,cancel){
 const avatar={position:new T.Vector3(stops[start].x,0,platformZ)},railAction={},train={position:new T.Vector3()}
 const noop=()=>{},data={...shuttle,avatar,railAction,train,performance:{now:()=>start*16000+100},canTraverse:x=>!blocked||x===stops[start].x,storeInteriorCollision:()=>({inside:false}),activeCar:null,firstJourneyActive:false,underwaterPool:{isActive:()=>false},greenvilleBirthdayMode:false,setMessage:noop,setRailHint:noop,setOnRail:noop,setMenuOpen:noop,setRailGuide:noop,resetAllMovement:noop}
 const ride=new Function(...Object.keys(data),js+';return {moveTrain,aboard:()=>aboard}')(...Object.values(data))
 railAction.current();assert(ride.aboard())
 ride.moveTrain(start*16000+11000);assert.equal(avatar.position.x,0)
 if(cancel)railAction.current();else ride.moveTrain((start+1)*16000)
 assert(!ride.aboard());assert.equal(avatar.position.y,0)
 assert.equal(avatar.position.x,stops[blocked||cancel?start:1-start].x)
}
for(const start of [0,1]){trip(start,false,false);trip(start,true,false);trip(start,false,true)}
console.log('PASS shuttle timing, two directions, blocked arrivals and return')
const pedestrians=build('runtime/StreetVerseChicagoPedestrianRoutineRuntime.ts').createStreetVerseChicagoPedestrianRoutines(scene,()=> 'red')
assert.equal(pedestrians.counts.crossingResidents,18)
for(let i=0;i<100;i++){pedestrians.tick(i*40);scene.traverse(m=>{if(m.isInstancedMesh)assert(m.instanceMatrix.array.every(Number.isFinite))})}
pedestrians.dispose();assert.equal(scene.children.length,0)
console.log('PASS 18 walking pedestrians, matrices and disposal')
}
