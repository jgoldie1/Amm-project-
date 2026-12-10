// Static curriculum only; no student data, accounts, payments or publishing.
export const lessons=Object.freeze([['story','Write a fictional story',5],['scene','Choose a fictional virtual set',5],['action','Storyboard character action',10],['audio','Plan original audio and captions',5],['credits','Add title and credits',5]].map(([id,title,seconds])=>Object.freeze({id,title,seconds})));
export function createPracticePlan(){return Object.freeze({durationSeconds:lessons.reduce((n,l)=>n+l.seconds,0),lessons,visibility:'private',sharingEnabled:false,requiresAdultReview:true});}
