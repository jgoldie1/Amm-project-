import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import {assertSafePublicEnv} from './scripts/public-env-guard.mjs'
import { fileURLToPath, URL } from 'node:url'

// Keep the pinned compatibility package and its JS API, but move its
// embedded WASM bytes to a content-hashed build asset. Fail closed on upstream
// packaging changes rather than silently restoring a multi-megabyte JS chunk.
function externalRapierWasm(): Plugin {
  return {
    name: 'tryamm-external-rapier-wasm',
    apply: 'build',
    enforce: 'pre',
    transform(code, id) {
      if (!/[/\\\\]@dimforge[/\\\\]rapier3d-compat[/\\\\].*rapier\.mjs$/.test(id)) return
      const pattern = /(["'])(AGFzbQ[A-Za-z0-9+/=]{100000,})\1/g
      const matches = [...code.matchAll(pattern)]
      if (matches.length !== 1) this.error('Rapier WASM packaging changed: expected exactly one embedded binary')
      const match = matches[0]
      const bytes = Buffer.from(match[2], 'base64')
      if (bytes.length < 100000 || bytes.readUInt32LE(0) !== 0x6d736100) this.error('Invalid embedded Rapier WASM')
      const asset = this.emitFile({type: 'asset', name: 'rapier-engine.wasm', source: bytes})
      // The compatibility decoder is synchronous. Populate its input from a
      // fetched asset before the exported initializer is invoked. Keep the
      // original initializer intact, including its generator-based async code.
      const prefix = 'let __tryammRapierBase64;let __tryammRapierPending;\nexport function __tryammPrepareRapierWasm(){if(!__tryammRapierPending){__tryammRapierPending=(async()=>{const response=await fetch(import.meta.ROLLUP_FILE_URL_'+asset+');if(!response.ok)throw new Error("Rapier WASM download failed: "+response.status);const bytes=new Uint8Array(await response.arrayBuffer());let text="";for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));__tryammRapierBase64=btoa(text)})().catch(error=>{__tryammRapierPending=undefined;throw error})}return __tryammRapierPending}\n'
      return {code: prefix + code.slice(0, match.index!) + '__tryammRapierBase64' + code.slice(match.index! + match[0].length), map: null}
    },
  }
}

export default defineConfig({
  plugins: [externalRapierWasm(), react(), {name:'safe-public-environment',configResolved(config){assertSafePublicEnv({...process.env,...config.env})}}],
  resolve: {
    alias: [
      {
        // Quantum Slicer: redirect only the bare package import. Regex keeps
        // three/examples/* and three/addons/* working normally.
        find: /^three$/,
        replacement: fileURLToPath(new URL('./node_modules/three/src/Three.js', import.meta.url)),
      },
    ],
  },
  build: {
    // Export an inspectable bundle graph for the independent business-app isolation gate.
    manifest: true,
    // The founder and other mobile players still use iOS 15. Vite 7's default
    // Safari 16 target does not cover those devices.
    target: ['es2020', 'safari15'],
    cssTarget: 'safari15',
    chunkSizeWarningLimit: 600,
    modulePreload: {
      resolveDependencies(_filename, deps) {
        // Do not advertise the heavy Three.js / StreetVerse 3D chunks in the
        // initial HTML preload graph. They remain available and will load when
        // their importing 3D route/runtime actually needs them. This keeps the
        // iPhone-safe HTML city and non-3D TRYAMM pages from paying the WebGL
        // download/parse cost during first paint.
        return deps.filter(dep =>
          !dep.includes('vendor-three') &&
          !dep.includes('vendor-maplibre') &&
          !dep.includes('streetverse-creator-3d') &&
          !dep.includes('streetverse-3d-runtime')
        )
      },
    },
    rollupOptions: {
      // Vercel routes /streetverse to streetverse-safe.html. Declare both HTML
      // documents as Vite build inputs so the safe entry and its hashed module
      // graph are emitted into dist for the production deployment.
      input: {
        holoHuman: fileURLToPath(new URL('./holohuman.html', import.meta.url)),
        businessApp: fileURLToPath(new URL('./business-app.html', import.meta.url)),
        fullSite: fileURLToPath(new URL('./site-demo.html', import.meta.url)),
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        streetverseSafe: fileURLToPath(new URL('./streetverse-safe.html', import.meta.url)),
        streetverseGlobalBuilder: fileURLToPath(new URL('./streetverse-global-builder.html', import.meta.url)),
        quantumRealityPreview: fileURLToPath(new URL('./quantum-reality-preview.html', import.meta.url)),
        quantumReality3D: fileURLToPath(new URL('./quantum-reality-3d.html', import.meta.url)),
      },
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id, graph) {
          // Let Rollup order first-party modules from their actual dependency graph.
          // Grouping data and runtimes by folder introduced circular chunks that
          // accessed constants before initialization and stopped the homepage.
          if (!id.includes('node_modules')) return
          // Sparrow Map is a lazy feature. Keep MapLibre isolated so the map engine
          // never inflates the Sparrow component chunk or the initial app graph.
          if (id.includes('/maplibre-gl/')) return 'vendor-maplibre'
          if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/')) return 'vendor-react'

          // Keep optional Three.js utility/add-on code separate from the core renderer.
          // Previously three + three-stdlib were forced into one ~671 kB minified chunk,
          // which crossed Vite's 600 kB production warning threshold. Keeping stdlib in
          // its own cacheable chunk reduces the core download and lets routes load the
          // utility layer independently when they actually need it.
          if (id.includes('/three-stdlib/')) return 'vendor-three-stdlib'
          // Keep Three's renderer and the non-leaf core in one chunk: the
          // 2026-12-07 mobile visual gate proved the previous forced split
          // generated a renderer/core circular chunk and a startup TDZ error.
          // Split only a verified transitive leaf closure of math/geometry/core
          // modules; never pull a renderer-dependent module into this leaf.
          if (id.includes('/three/src/')) {
            if (!graph) return undefined
            const source = (file:string)=>file.includes('/three/src/')
            const eligible=(file:string)=>source(file)&&!file.includes('/three/src/renderers/')&&!/\/three\/src\/Three[^/]*\.js$/.test(file)
            const closure=new Set<string>()
            const visit=(file:string,seen:Set<string>):boolean=>{
              if(seen.has(file))return true
              if(!eligible(file))return false
              const info=graph.getModuleInfo(file)
              if(!info)return false
              seen.add(file)
              return info.importedIds.every(dep=>visit(dep,seen))
            }
            for(const file of graph.getModuleIds()){
              if(!/\/three\/src\/(math|core|geometries)\//.test(file))continue
              const seen=new Set<string>()
              if(visit(file,seen))for(const dep of seen)closure.add(dep)
            }
            return closure.has(id)?'vendor-three-core':'vendor-three-renderer'
          }
          if (id.includes('/three/')) return 'vendor-three-addons'

          if (id.includes('/@supabase/')) return 'vendor-supabase'
          if (id.includes('/livekit-client/') || id.includes('/@livekit/')) return 'vendor-livekit'
          if (id.includes('/howler/') || id.includes('/tone/') || id.includes('/lottie-web/') || id.includes('/@lottiefiles/')) return 'vendor-media'
          if (id.includes('/@google/generative-ai/') || id.includes('/ai/')) return 'vendor-ai'
          if (id.includes('/face-api.js/')) return 'vendor-vision'
          if (id.includes('/zustand/')) return 'vendor-state'
        },
      },
    },
  },
})
