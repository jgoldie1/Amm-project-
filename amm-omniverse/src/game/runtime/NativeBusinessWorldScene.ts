import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

/** Isolated preview adapter. Does not publish an asset or authorize a world. */
export async function loadNativeBusinessWorld(bytes: ArrayBuffer) {
  if (bytes.byteLength < 28 || bytes.byteLength > 5_000_000) throw new Error('Invalid GLB size')
  const header = new DataView(bytes)
  if (header.getUint32(0, true) !== 0x46546c67 || header.getUint32(4, true) !== 2 || header.getUint32(8, true) !== bytes.byteLength) throw new Error('Invalid GLB header')
  const length = header.getUint32(12, true)
  if (length % 4 || length + 28 > bytes.byteLength || header.getUint32(16, true) !== 0x4e4f534a) throw new Error('Invalid GLB JSON chunk')
  const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, length)))
  if (doc.asset?.generator !== 'TRYAMM Native Business World Builder' || !Array.isArray(doc.nodes) || doc.nodes.length > 5000 || !Array.isArray(doc.buffers) || doc.buffers.length !== 1 || doc.buffers.some((b: {uri?: string}) => b.uri !== undefined) || doc.images?.length || doc.extensionsUsed?.length || doc.extensionsRequired?.length) throw new Error('Unsupported native asset')
  const end = 20 + length
  if (header.getUint32(end + 4, true) !== 0x004e4942 || end + 8 + header.getUint32(end, true) !== bytes.byteLength) throw new Error('Invalid binary chunk')
  const loader = new GLTFLoader()
  const gltf = await loader.parseAsync(bytes, '')
  const scene = gltf.scene
  const rooms = doc.nodes.filter((n: {name?: string}) => typeof n.name === 'string' && n.name.endsWith(' floor')).map((n: {name: string; translation: number[]}) => ({label:n.name.slice(0,-6),x:n.translation[0],z:n.translation[2]})).sort((a: {x:number},b: {x:number}) => a.x-b.x)
  const geometries = new Set<THREE.BufferGeometry>()
  const materials = new Set<THREE.Material>()
  scene.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return
    if (!object.geometry.getAttribute('normal')) object.geometry.computeVertexNormals()
    geometries.add(object.geometry)
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material)
  })
  const dispose = () => {scene.removeFromParent();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose())}
  if (!rooms.length || rooms.some((r: {x:number;z:number})=>!Number.isFinite(r.x)||!Number.isFinite(r.z))) {dispose();throw new Error('Missing room positions')}
  return {scene,rooms,dispose}
}
