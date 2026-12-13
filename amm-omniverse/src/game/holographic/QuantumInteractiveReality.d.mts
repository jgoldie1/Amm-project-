export type RealityMode='quantum-tag'|'gremlin-chaos'|'specter-response'
export type RealityInput='touch'|'keyboard'|'gamepad'|'screen-pointer'|'xr-controller'
export type RealityRound={mode:RealityMode;startedAt:number;lastAt:number;score:number;tagged:string[];finished:boolean;branch:string|null;previewOnly:true;rankedAuthority:false;realMoney:false;remoteMultiplayer:false;hardwareCertified:false;originalMediaOnly:true}
export type RealityTarget={id:string;opensMs:number;closesMs:number;x:number;y:number;value:number}
export const REALITY_MODES:Record<RealityMode,{title:string;objective:string;durationMs:number}>
export const REALITY_INPUTS:readonly RealityInput[]
export const REALITY_RELEASE:Pick<RealityRound,'previewOnly'|'rankedAuthority'|'realMoney'|'remoteMultiplayer'|'hardwareCertified'|'originalMediaOnly'>
export function beginRealityRound(mode:RealityMode,now:number):RealityRound
export function activeRealityTargets(state:RealityRound,now:number):RealityTarget[]
export function advanceRealityRound(state:RealityRound,now:number):RealityRound
export function tagRealityTarget(state:RealityRound,event:{id:string;input:RealityInput;now:number}):RealityRound
