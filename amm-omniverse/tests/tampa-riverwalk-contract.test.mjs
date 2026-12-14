import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const scene=readFileSync(new URL('../src/components/TampaRiverwalkPreview.tsx',import.meta.url),'utf8')
const launcher=readFileSync(new URL('../src/components/StreetVerseGlobalWorld.tsx',import.meta.url),'utf8')
test('Tampa is explicitly launched from the city grid without replacing Chicago',()=>{
 assert.match(launcher,/PLAY TAMPA RIVERWALK/)
 assert.match(launcher,/if\(tampaPreview\)return <TampaRiverwalkPreview/)
 assert.match(launcher,/id==='chicago'&&onEnterChicago/)
})
test('movement and checkpoint safeguards remain in source',()=>{
 for(const token of ['THREE.MathUtils.clamp','onPointerCancel={stop}','onLostPointerCapture={stop}','stageRef.current=current+1','Math.hypot(position.current.x-target.x,position.current.z-target.z)>4'])assert.ok(scene.includes(token),token)
})
test('salon entrance and return preserve exterior position',()=>{
 for(const token of ['Math.hypot(position.current.x,position.current.z+32)>4','exterior.current={...position.current}','position.current={...exterior.current}','salonTaskRef.current=task+1','#beauty-studio'])assert.ok(scene.includes(token),token)
})
test('avatar reuse and fallback are explicit',()=>{
 for(const token of ['<AvatarCreator','applyHeroAvatarMorphProfile','sv-black-woman-adult-01','sv-black-man-adult-01','new GLTFLoader()',"!bones||(!textured&&castId!=='lateasia-monroe')||!walk",'animateCharacter(model'])assert.ok(scene.includes(token),token)
})
test('storage validation and preview-only animation controls remain explicit',()=>{
 for(const token of ['Number.isInteger(s.stage)','Number.isFinite(s.x)','Number.isFinite(s.z)','tryamm.streetverse.tampa.preview.v1','tryamm.streetverse.tampa.style.v1','PREVIEW','const stationary=','jumpElapsed.current<0&&!stationary'])assert.ok(scene.includes(token),token)
})

test('every global city card launches shared hospital with isolated progress',()=>{
 assert.match(launcher,/prioritizedGlobalCities\(\)\.map\(c=>/)
 assert.match(launcher,/setHospitalCity\(\{id:c.id,name:c.name\}\)/)
 assert.match(launcher,/hospitalCity=\{hospitalCity\}/)
 for(const token of ['tryamm.streetverse.hospital.progress.v1.','hospitalCity?.id','hospitalOnly){onClose()','if(inside||hospital||hospitalOnly)return false','<HospitalInterior stage={hospitalTask}/>','anatomyMode={hospital?anatomyMode:'])assert.ok(scene.includes(token),token)
})

test('global safety desk reuses fleet geometry and keeps response preview isolated',()=>{
 const safety=readFileSync(new URL('../src/components/StreetVerseGlobalSafetyDesk.tsx',import.meta.url),'utf8')
 assert.match(launcher,/setSafetyCity\(\{id:c.id,name:c.name,country:c.country\}\)/)
 for(const token of ['buildEmergencyVehiclePreview(kind)','<ResponseVehicle','THREE.MathUtils.damp','n.geometry.dispose()','No live city route or actual dispatch'])assert.ok(safety.includes(token),token)
 assert.ok(!safety.includes("dispatchEvent("))
})
