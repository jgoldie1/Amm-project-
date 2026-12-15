export interface SpeakerToken { readonly id:string; readonly generation:number }
export function createTurnGate(): {begin(id:string):SpeakerToken|null; accepts(token:SpeakerToken|null):boolean; stop():void; finish(token:SpeakerToken|null):boolean};
export interface EncryptedPlan {version:1;salt:number[];iv:number[];ciphertext:number[]}
export function encryptPlan(plan:unknown,passphrase:string):Promise<EncryptedPlan>;
export function decryptPlan(envelope:unknown,passphrase:string):Promise<unknown>;
