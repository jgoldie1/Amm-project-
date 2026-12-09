// Fictional branching civic stories, not real dispatch, medicine, legal decisions or custody.
const STORIES={
 'community-help':{label:'Community assistance',start:'dispatch',nodes:{
 dispatch:{facility:'Dispatch',prompt:'A fictional resident requests assistance.',choices:[['dialogue','Send community assistance team','police'],['health','Request fictional medical assistance','hospital']]},
 police:{facility:'Police station',prompt:'The resident explains a neighborhood disagreement. No guilt is presumed.',choices:[['resolve','Document dialogue and voluntary referral','resolved'],['review','Request independent fictional legal review','court']]},
 hospital:{facility:'Virtual hospital',prompt:'Mock patient arrival; clinical decisions are not part of this exercise.',choices:[['handoff','Record fictional administrative handoff','resolved']]},
 court:{facility:'Courtroom',prompt:'Review both fictional accounts; allegation is not proof.',choices:[['dismiss','Close the fictional matter without a finding','resolved'],['support','Refer to voluntary community support','resolved']]},
 resolved:{facility:'Community support',prompt:'Fictional assistance story complete.',choices:[]}
 }},
 'justice-process':{label:'Due process and reentry',start:'review',nodes:{
 review:{facility:'Court clerk',prompt:'A fictional case is awaiting independent review. The person is presumed innocent.',choices:[['hearing','Proceed to fictional hearing','court']]},
 court:{facility:'Courtroom',prompt:'Both fictional sides are heard. Select a story branch, not a legal judgment.',choices:[['release','Fictional release and support branch','reentry'],['custody','Fictional court-authorized temporary custody branch','jail']]},
 jail:{facility:'Virtual jail',prompt:'Review a fictional custody record, access to counsel and welfare needs.',choices:[['access','Record legal contact and independent status review','status-review']]},
 'status-review':{facility:'Courtroom',prompt:'A fictional independent review authorizes release in this story.',choices:[['release','Record fictional release','reentry']]},
 reentry:{facility:'Reentry center',prompt:'Explore fictional housing, education and community support.',choices:[['finish','Complete fictional support plan','resolved']]},
 resolved:{facility:'Community support',prompt:'Fictional scenario complete.',choices:[]}
 }}
}
export function listCivicStories(){return Object.entries(STORIES).map(([id,s])=>({id,label:s.label}))}
function getStory(id){if(!Object.hasOwn(STORIES,id))throw Error('Unknown civic story');return STORIES[id]}
export function startCivicStory(cityId,storyId){if(typeof cityId!=='string'||!/^[a-z][a-z0-9-]{0,39}$/.test(cityId))throw Error('Invalid city');getStory(storyId);return {cityId,storyId,history:[],simulationOnly:true,realAuthority:false}}
function resolve(state){
 const story=getStory(state.storyId);if(!Array.isArray(state.history)||state.history.length>8)throw Error('Invalid story history')
 let nodeId=story.start
 for(const id of state.history){const c=story.nodes[nodeId].choices.find(x=>x[0]===id);if(!c)throw Error('Invalid story transition');nodeId=c[2]}
 return story.nodes[nodeId]
}
export function civicStoryView(state){startCivicStory(state.cityId,state.storyId);const node=resolve(state);return {facility:node.facility,prompt:node.prompt,choices:node.choices.map(([id,label])=>({id,label})),complete:node.choices.length===0,simulationOnly:true,realAuthority:false}}
export function chooseCivicStory(state,choiceId){const clean=startCivicStory(state.cityId,state.storyId);const node=resolve(state);if(!node.choices.some(x=>x[0]===choiceId))throw Error('Unavailable story choice');return {...clean,history:[...state.history,choiceId]}}
