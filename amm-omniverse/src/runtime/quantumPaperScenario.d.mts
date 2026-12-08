export type Scenario='rising'|'falling'|'volatile'|'gap-loss'
export type PaperResult={scenario:Scenario;synthetic:true;paperOnly:true;realMoney:false;settings:{maxExposureBps:number;maxDrawdownBps:number;feeBps:number};robot:{initialCashCents:number;endingCashCents:number;feesCents:number;trades:{bar:number;side:'buy'|'sell';units:number;price:number;feeCents:number}[];equity:number[];maxDrawdownBps:number;stopped:boolean};benchmark:{name:string;endingCashCents:number;feesCents:number};cashBaselineCents:number;warning:string}
export const SCENARIOS:readonly Scenario[]
export function comparePaperScenario(input?:{scenario?:Scenario;maxExposureBps?:number;maxDrawdownBps?:number;feeBps?:number}):PaperResult
