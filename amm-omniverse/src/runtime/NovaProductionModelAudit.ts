import * as THREE from 'three'
import {auditBJMetaHumanForStreetVerse} from './StreetVerseBJMetaHumanBridge.ts'
export const NOVA_PRODUCTION_TARGET={characterId:'nova',maxTriangles:75000,maxRenderableMeshes:48,maxTextureDimension:2048,requiredReview:['asset-license','original-character-rights','texture-and-material-quality','lip-sync','teaching-motion','mobile-performance','independent-visual-review']} as const
// This operates on a loaded candidate, not metadata that asserts a model is real.
// Model import and trusted asset distribution remain separate tasks.
export function auditNovaProductionCandidate(root:THREE.Object3D,clips:readonly THREE.AnimationClip[]){
 const base=auditBJMetaHumanForStreetVerse(root,clips)
 const issues=[...base.issues]
 if(base.totalTriangles>NOVA_PRODUCTION_TARGET.maxTriangles)issues.push('Triangle budget exceeded')
 if(base.renderableMeshes>NOVA_PRODUCTION_TARGET.maxRenderableMeshes)issues.push('Mesh budget exceeded')
 if(!clips.some(c=>/teach|point|explain|gesture/i.test(c.name)&&c.duration>0&&c.tracks.length>0))issues.push('Missing teaching gesture animation')
 if(clips.some(c=>!Number.isFinite(c.duration)||c.duration<=0||c.tracks.length===0))issues.push('Invalid animation clip')
 let textures=0;const seen=new Set<THREE.Texture>()
 root.traverse(node=>{if(!(node instanceof THREE.Mesh))return;for(const mat of (Array.isArray(node.material)?node.material:[node.material])){for(const value of Object.values(mat)){if(!(value instanceof THREE.Texture)||seen.has(value))continue;seen.add(value);textures++;const img=value.image;if(!img||!Number.isFinite(img.width)||!Number.isFinite(img.height)||img.width<=0||img.height<=0||img.width>2048||img.height>2048)issues.push('Texture dimensions outside supported budget')}}})
 return {...base,ok:issues.length===0,issues,textures,visualQualityVerified:false,licenseVerified:false,productionApproved:false,requiresReview:[...NOVA_PRODUCTION_TARGET.requiredReview]}
}
