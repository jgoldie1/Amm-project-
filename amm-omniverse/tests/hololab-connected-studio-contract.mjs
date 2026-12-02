import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8')
const studio=read('../src/components/HoloLabConnectedStudio.tsx')
const gateway=read('../src/components/HoloLabGateway.tsx')
const main=read('../src/main.tsx')
const kit=read('../src/game/gifts/HolographicGiftKit.ts')
assert.match(gateway,/<HoloLabConnectedStudio\s*\/>/)
for(const route of ['/xr','/immersive-worlds','/live','/live-test','/holo-drama','/omnibox','/spectra-studios','/asset-factory','/faithverse','/network/studio','/business-os','/streetverse']){
 assert.ok(studio.includes(route),route)
 assert.ok(main.includes(route),'Route not registered: '+route)
}
for(const name of ['holo-ads-studio.html','omega-celestial-gift-lab.html']){
 assert.ok(studio.includes('/'+name))
 const html=read('../public/'+name)
 assert.ok(html.includes('href="/holo-lab"'))
 assert.match(html,/preview/i)
}
for(const id of ['spark','rose','heart','america250','mic-drop','crown','lion','shofar','menorah-light','pk-crown','galaxy','omnibox-premiere']){
 assert.ok(studio.includes("'"+id+"'"))
 assert.ok(kit.includes(id))
}
assert.match(studio,/playLottie\(host.current,animKey/)
assert.match(studio,/stopLottie\(animation\)/)
assert.match(studio,/prefers-reduced-motion/)
assert.match(studio,/previewOnly:true,settlementVerified:false,hardwareVerified:false/)
assert.match(studio,/four-view software simulation/)
assert.match(studio,/No gift sent, balance changed or PK score awarded/)
assert.doesNotMatch(studio,/fetch\(|dispatchEvent\(|localStorage\./)
const xr=read('../src/components/ImmersiveWorldViewport.tsx')
assert.match(main,/else if\(isHoloXRStandalone\).*<ImmersiveWorldViewport/)
assert.match(gateway,/path==='\/xr'\|\|path==='\/immersive-worlds'/)
assert.match(xr,/window\.isSecureContext/)
assert.match(xr,/scene\.background=transparent\?null:opaqueBackground/)
assert.match(xr,/renderer\.setClearAlpha\(transparent\?0:1\)/)
assert.match(xr,/startingRef\.current\|\|sessionRef\.current/)
assert.match(xr,/sessionRef\.current!==session/)
assert.match(xr,/disabled=\{!!xrActive\|\|xrStarting\}/)
assert.match(xr,/ENTER AR \/ MR/)
assert.match(xr,/3D FALLBACK/)
console.log('HoloLab connected studio and XR source contract passed')
