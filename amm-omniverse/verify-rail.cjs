const assert=require('node:assert/strict'),esbuild=require('esbuild')
const m={exports:{}}
new Function('module','exports','require',esbuild.buildSync({entryPoints:['src/runtime/StreetVerseRailJourney.ts'],bundle:true,write:false,platform:'node',external:['react'],jsx:'automatic'}).outputFiles[0].text)(m,m.exports,require)
const {start,advance:go,lines,hubs,lower}=m.exports
assert.equal(lines.length,8)
const entered=go(start,'enter','lift'),platform=go(entered,'tap')
assert(entered.stepFree&&platform.paid)
assert.equal(go(start,'board','ROOSEVELT'),start)
assert.equal(go(entered,'transfer','blue'),entered)
assert.equal(go(platform,'tap'),platform)
assert.equal(go(platform,'transfer','red'),platform)
const underground=go(platform,'transfer','blue')
assert(underground.paid&&lower(underground.line,underground.stop))
const ride=(state,dest)=>{
 const car=go(state,'board',dest)
 assert.equal(car.phase,'car')
 const moving=go(car,'depart')
 for(const a of ['alight','board','transfer','exit','tap','depart'])assert.equal(go(moving,a),moving)
 const arrival=go(moving,'arrive')
 assert.equal(arrival.stop,dest)
 const done=go(arrival,'alight')
 assert.equal(done.phase,'platform')
 return done
}
let state=ride(underground,'JACKSON')
state=ride(go(state,'transfer','red'),'HOWARD')
state=ride(go(state,'transfer','yellow'),'DEMPSTER-SKOKIE')
assert.equal(state.rides,3);assert.equal(state.transfers,3);assert.equal(go(state,'exit').paid,false)
const visited=new Set(['green'])
for(let i=0;i<8;i++)for(const [stop,ids] of Object.entries(hubs)){
 for(const from of ids)for(const to of ids){
  const here={...platform,stop,line:from}
  const there=go(here,'transfer',to)
  assert.equal(there.line,to);assert(there.paid)
  if(visited.has(from))visited.add(to)
 }
}
assert.equal(visited.size,8)
let count=0
for(const line of lines)for(const stop of line.stops)for(const dest of line.stops)if(stop!==dest){ride({...platform,line:line.id,stop},dest);count++}
console.log('PASS',count,'station pairs in simplified network, eight connected lines, fare and door checks')
const lake=ride(go(ride(underground,'JACKSON'),'transfer','red'),'LAKE')
const street=go(lake,'walk')
assert.equal(street.stop,'WASHINGTON/WABASH')
assert.equal(go(street,'walk').stop,'LAKE')
assert.equal(go(platform,'walk'),platform)
console.log('PASS Lake street transfer and return')
