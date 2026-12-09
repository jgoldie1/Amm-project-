export type GeneratedDistrictMissionAnchor = {
 missionId:string
 title:string
 category:'exploration'|'story'|'business'|'delivery'|'racing'|'puzzle'
 position:{x:number;y:number;z:number}
 radius:number
 clue?:string
}
const categories=new Set(['exploration','story','business','delivery','racing','puzzle'])
/** Deterministic, authored starter missions for the fictional preview districts; not real-world POIs. */
export function createPreviewMissionAnchors(cityId:string,buildings:Array<{id:string;position:number[]}>):GeneratedDistrictMissionAnchor[]{
 if(!['chicago','tampa','detroit'].includes(cityId))throw new Error('Unknown preview city')
 const selected=buildings.filter((b,i)=>i%4===0).slice(0,4)
 return selected.map((b,i)=>({missionId:cityId+'-preview-'+(i+1),title:['Discover the block','Find the neighborhood landmark','Explore the district','Visit the next street'][i],category:'exploration',position:{x:b.position[0],y:1.6,z:b.position[2]},radius:7,clue:'Preview mission: explore this fictional generated block.'}))
}
export function validatePreviewMissionAnchors(value:unknown):GeneratedDistrictMissionAnchor[]{
 if(!Array.isArray(value)||value.length>100)throw new Error('Invalid mission anchor list')
 const ids=new Set<string>()
 return value.map((v)=>{if(!v||typeof v!=='object')throw new Error('Invalid mission anchor');const a=v as Record<string,any>;const p=a.position
 if(typeof a.missionId!=='string'||!a.missionId.trim()||a.missionId.length>100||ids.has(a.missionId)||typeof a.title!=='string'||!a.title.trim()||a.title.length>160||!categories.has(a.category)||!p||![p.x,p.y,p.z].every((n:any)=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=10000)||typeof a.radius!=='number'||!Number.isFinite(a.radius)||a.radius<1||a.radius>50)throw new Error('Invalid mission anchor fields')
 ids.add(a.missionId);return {missionId:a.missionId,title:a.title,category:a.category,position:{x:p.x,y:p.y,z:p.z},radius:a.radius,clue:typeof a.clue==='string'?a.clue.slice(0,300):undefined}})
}
