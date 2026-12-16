// Chicago-first creator and business campaign. Local review only; no enrollment or payment.
export const CHICAGO_CREATOR_TRACKS=Object.freeze(['music','film','livestream','beauty','technology','automotive','food','fashion','sports','retail','faith','community','accessibility']);
export const CHICAGO_MISSIONS=Object.freeze([
 Object.freeze({id:'circle-park-welcome',title:'Welcome to Chicago',district:'Circle Park',requires:[]}),
 Object.freeze({id:'taylor-creator',title:'Create Your Chicago Reel',district:'Taylor Street',requires:['circle-park-welcome']}),
 Object.freeze({id:'local-business',title:'Discover a Local Business',district:'Taylor Street',requires:['circle-park-welcome']}),
 Object.freeze({id:'artist-showcase',title:'Chicago Artist Showcase',district:'Near West Side',requires:['taylor-creator']}),
 Object.freeze({id:'community-service',title:'Feed Chicago Awareness',district:'Near West Side',requires:['circle-park-welcome']}),
 Object.freeze({id:'founder-showcase',title:'Chicago Creator and Business Festival',district:'Near West Side',requires:['artist-showcase','local-business','community-service']})
].map(m=>Object.freeze({...m,requires:Object.freeze(m.requires)})));
export function reviewChicagoCreator({tracks,adult,guardianReview=false,consent,rightsReview,completed=[]}={}){
 if(!Array.isArray(tracks)||!tracks.length||tracks.some(t=>!CHICAGO_CREATOR_TRACKS.includes(t))||typeof adult!=='boolean'||!Array.isArray(completed)||completed.some(id=>!CHICAGO_MISSIONS.some(m=>m.id===id)))throw Error('Invalid creator review');
 const done=new Set(completed);
 for(const m of CHICAGO_MISSIONS)if(done.has(m.id)&&!m.requires.every(id=>done.has(id)))throw Error('Missing mission prerequisite');
 const missing=[];if(consent!==true)missing.push('consent');if(rightsReview!==true)missing.push('rights');if(!adult&&guardianReview!==true)missing.push('guardian-review');
 return Object.freeze({tracks:Object.freeze([...new Set(tracks)]),missing:Object.freeze(missing),availableMissions:Object.freeze(CHICAGO_MISSIONS.filter(m=>!done.has(m.id)&&m.requires.every(id=>done.has(id))).map(m=>m.id)),profilePublished:false,enrollmentVerified:false,gameplayVerified:false,payoutAuthorized:false,donationCollectionAuthorized:false});
}
