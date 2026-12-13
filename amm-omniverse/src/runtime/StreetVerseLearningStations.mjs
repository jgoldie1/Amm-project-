// Proximity-based educational invitations, not actual property locations.
const mapping=Object.freeze({creator:'music','business-district':'storefront',transit:'transport',landmark:'stewardship'})
export function nearbyLearningStation(position,anchors,driving=false){
 if(driving||!position||!Number.isFinite(position.x)||!Number.isFinite(position.y)||!Array.isArray(anchors))return null
 let nearest=null,distance=6
 for(const anchor of anchors){
  if(!anchor||!Object.prototype.hasOwnProperty.call(mapping,anchor.kind)||!Number.isFinite(anchor.x)||!Number.isFinite(anchor.y))continue
  const d=Math.hypot(position.x-anchor.x,position.y-anchor.y)
  if(d<=distance){distance=d;nearest={stationId:anchor.id,label:anchor.label,missionId:'streetverse-life-'+mapping[anchor.kind],distance:d}}
 }
 return nearest
}
