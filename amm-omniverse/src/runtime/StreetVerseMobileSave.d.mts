type MobileSave={x:number;y:number;car:{x:number;y:number};heading:number;visited:string[];vehicle:false};
export function normalizeMobileSave(raw:unknown,missionIds:readonly string[]):MobileSave;
export function readMobileSave(storage:Pick<Storage,'getItem'>,key:string,missionIds:readonly string[]):MobileSave;
export function writeMobileSave(storage:Pick<Storage,'setItem'>,key:string,value:unknown):boolean;
