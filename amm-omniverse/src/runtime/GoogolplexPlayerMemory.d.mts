export const GOOGOLPLEX_PLAYER_KEY:string
export function readPlayerCheckpoint(storage:Storage):{version:1,x:number,z:number,vehicle:false,updatedAt:string}|null
export function writePlayerCheckpoint(storage:Storage,x:number,z:number):boolean
