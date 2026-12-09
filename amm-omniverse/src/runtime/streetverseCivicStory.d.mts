export type CivicState={cityId:string;storyId:string;history:string[];simulationOnly:true;realAuthority:false}
export function listCivicStories():{id:string;label:string}[]
export function startCivicStory(cityId:string,storyId:string):CivicState
export function civicStoryView(state:CivicState):{facility:string;prompt:string;choices:{id:string;label:string}[];complete:boolean;simulationOnly:true;realAuthority:false}
export function chooseCivicStory(state:CivicState,choiceId:string):CivicState
