import type {AnimationMixer,AnimationClip} from 'three'
export type LivingMotionRequest={channel:'locomotion'|'upperBody'|'face'|'gaze';clip:string;priority:number;weight:number}
export function createLivingMotion(options:{mixer:AnimationMixer;clips:AnimationClip[];fadeSeconds?:number}):{
 apply(requests:LivingMotionRequest[]):{applied:true;channels:string[]}|{applied:false;reason:string}
 registerClip(clip:AnimationClip):boolean
 dispose():void
}
