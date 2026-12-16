export type RealityTier='lite'|'balanced'|'full';
export function createAdaptiveReality(options?:{preferLite?:boolean;devicePixelRatio?:number}):{readonly tier:RealityTier;readonly pixelRatio:number;sample(now:number,visible?:boolean):{tier:RealityTier;pixelRatio:number;meanFrameMs:number;slowFraction:number}|null};
