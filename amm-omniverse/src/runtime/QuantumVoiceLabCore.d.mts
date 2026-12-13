export function selectQuantumLocalVoice<T extends {localService:boolean;lang:string;voiceURI:string}>(voices:readonly T[],options?:{languageTag?:string;preferredURI?:string;deviceLanguage?:string}):T|null;
export function quantumVoiceSettings(rate?:number,pitch?:number):{rate:number;pitch:number};
