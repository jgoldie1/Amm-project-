// Cache only public synthetic data, never credentials, profiles or characters.
const name='streetverse-verified-districts-v1'
export async function districtFile(url){
 try{return await fetch(url,{cache:'no-store'})}
 catch(error){
  const hit=await caches.open(name).then(c=>c.match(url)).catch(()=>null)
  if(!hit)throw error
  return hit
 }
}
export async function saveDistrict(base,manifest,bytes){
 try{
  const c=await caches.open(name)
  await c.put(base+'preview.glb',new Response(bytes))
  await c.put(base+'manifest.json',Response.json(manifest))
  return true
 }catch{return false}
}
export async function saveRegistry(rows){
 try{await (await caches.open(name)).put('/generated-assets/global-builder/verified.json',Response.json(rows))}
 catch{/* Storage denied. The live catalog is still usable. */}
}
