import music from './streetverse-music-time-machine-catalog.js';
import career from './streetverse-music-career-missions.js';
export function entertainmentPlan(){
 return {world:'StreetVerse',castSource:'MeetTheStubbs',artistReferences:music.artistReferences.map(name=>({name,mode:'HISTORICAL_REFERENCE',avatarApproved:false,voiceApproved:false,recordingApproved:false})),missions:career.getMusicMissions(),venues:['recording-studio','concert-stage','dance-floor','radio-station'],runtimeVerified:false,publishApproved:false};
}
export function startOriginalArtistCareer(id){return career.createMusicCareer(id);}
