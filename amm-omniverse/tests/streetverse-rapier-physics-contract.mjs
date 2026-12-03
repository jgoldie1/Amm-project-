import fs from 'node:fs'

const runtime=fs.readFileSync(new URL('../src/runtime/StreetVerseRapierPhysicsRuntime.ts',import.meta.url),'utf8')
const pkg=JSON.parse(fs.readFileSync(new URL('../package.json',import.meta.url),'utf8'))
const main=fs.readFileSync(new URL('../src/main.tsx',import.meta.url),'utf8')

if(!pkg.dependencies?.['@dimforge/rapier3d-compat'])throw new Error('Rapier dependency missing')
for(const x of [
  "new RAPIER.World",
  "RigidBodyDesc",
  "ColliderDesc.cuboid",
  "applyImpulse",
  "setLinearVelocity",
  "getTransform",
  "tryamm:rapier-physics-ready",
  "vehicleFoundation"
])if(!runtime.includes(x))throw new Error('Rapier runtime missing '+x)

if(!main.includes('installStreetVerseRapierPhysics'))throw new Error('Rapier runtime is not installed from main.tsx')
console.log('StreetVerse Rapier physics engine contract: PASS')

// Lifecycle regression guards; runtime behavior still requires browser acceptance.
for(const token of ['let installing:Promise<()=>void>|null=null','if(installing){await installing;return()=>{}}','if(installing===pending)installing=null','let disposed=false','if(disposed)return','api.ready=false','world.free()','window.__TRYAMM_RAPIER_PHYSICS__===api'])if(!runtime.includes(token))throw new Error('Rapier lifecycle guard missing: '+token)
console.log('Rapier lifecycle source contract: PASS')
