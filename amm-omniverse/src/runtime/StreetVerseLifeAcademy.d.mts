export const LIFE_LESSONS:ReadonlyArray<Readonly<{id:string;title:string;instructor:string;lesson:string;question:string;options:readonly string[];answer:number;feedback:string}>>;
export function checkLifeAnswer(id:string,answer:number):{correct:boolean;feedback:string;lessonId:string;externalExecutionAllowed:false;cashValueMinor:0;credentialAwarded:false};
export function lifeLearningXp(ids:readonly string[]):number;
