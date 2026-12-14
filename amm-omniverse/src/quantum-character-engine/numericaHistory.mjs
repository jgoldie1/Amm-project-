// TRYAMM historical mission catalog; fictional gameplay never presented as archival evidence.
const entry=(id,date,topic,source,mission)=>Object.freeze({id,date,topic,source,mission,missionFictional:true})
export const HISTORY=Object.freeze([
entry('immigration-2017','2017-01-25','Immigration enforcement and federal policy','https://www.presidency.ucsb.edu/documents/donald-j-trump-event-timeline','community-legal-aid'),
entry('pandemic-2020','2020-03-13','COVID-19 national emergency proclamation','https://trumpwhitehouse.archives.gov/presidential-actions/proclamation-declaring-national-emergency-concerning-novel-coronavirus-disease-COVID-19-outbreak/','hospital-supply-delivery'),
entry('vaccine-2020','2020-05-15','Operation Warp Speed announcement','https://trumpwhitehouse.archives.gov/issues/coronavirus/','cold-chain-logistics'),
entry('transition-2025','2025-01-20','Second presidential inauguration and policy changes','https://www.whitehouse.gov/presidents/donald-j-trump/','public-records-newsroom')
])
export function reviewHistoricalMedia(record={}){
 const r=record||{}
 const missing=[]
 if(!['archive','reenactment','fiction'].includes(r.kind))missing.push('kind')
 if(!['public-domain-verified','licensed','original'].includes(r.rights))missing.push('rights')
 for(const k of ['rightsReviewed','contextReviewed','captioned','privacyReviewed','editorialReviewed'])if(r[k]!==true)missing.push(k)
 if(r.kind==='archive'&&r.synthetic!==false)missing.push('archive-authenticity')
 if(r.kind!=='archive'&&r.disclosureVisible!==true)missing.push('fiction-disclosure')
 if(r.kind==='archive'&&!(typeof r.source==='string'&&/^https:\/\//.test(r.source)))missing.push('source')
 return {status:missing.length?'blocked':'independent-review-required',missing,publicationAuthorized:false,autoplay:false}
}
export const MISSION_ROLES=Object.freeze(['journalist','healthcare-logistics','community-volunteer','business-owner','legal-aid','city-planner'])
