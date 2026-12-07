export const studios=Object.freeze(['chicago','hollywood'].map(city=>Object.freeze({id:'soul-ascension-'+city,city,virtual:true,venueReference:city==='chicago'?'Cinespace Studios Chicago':'Paramount Studios Hollywood',affiliationVerified:false,bookingVerified:false})));
export const cameras=Object.freeze(['wide','runway','performer','audience','host','overhead','game-board','accessible-view']);
export const segments=Object.freeze(['opening','dance-line','artist','family-game','history','interview','closing']);
const shots={opening:['wide','host'], 'dance-line':['wide','runway','performer','audience'],artist:['wide','performer','audience'],'family-game':['host','game-board','wide'],history:['host','game-board'],interview:['host','performer'],closing:['wide','overhead']};
export function compileStudioRun({studioId,program}={}){
 if(!studios.some(s=>s.id===studioId)||!Array.isArray(program)||!program.length||program.length>64)throw Error('invalid_studio_program');
 let elapsed=0;const cues=[];
 for(const segment of program){
 if(!segment||!segments.includes(segment.kind)||!Number.isInteger(segment.seconds)||segment.seconds<12||segment.seconds>1800)throw Error('invalid_segment');
 const choices=shots[segment.kind];const count=Math.min(choices.length,Math.floor(segment.seconds/4));
 for(let i=0;i<count;i++)cues.push({at:elapsed+Math.floor(i*segment.seconds/count),camera:choices[i],segment:segment.kind,lighting:segment.kind==='dance-line'?'neon-groove':'steady-stage',transition:'cut'});
 elapsed+=segment.seconds;
 }
 return {studioId,durationSeconds:elapsed,cues,physicalBooking:false,liveStarted:false,visualCertified:false};
}
export function danceLineFlow({pairs=8,secondsPerPair=16}={}){
 if(!Number.isInteger(pairs)||pairs<1||pairs>32||!Number.isInteger(secondsPerPair)||secondsPerPair<8||secondsPerPair>60)throw Error('invalid_dance_line');
 return Array.from({length:pairs},(_,i)=>({pair:i+1,entrySeconds:i*secondsPerPair,exitSeconds:(i+1)*secondsPerPair,entryZone:'runway-start',exitZone:'runway-end',performers:[{lane:'left',x:-1.25},{lane:'right',x:1.25}],collisionVerified:false}));
}
