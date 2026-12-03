export type Instrument={readonly id:string;readonly name:string;readonly price:number}
export type Trade={id:string;side:'buy'|'sell';units:number;price:number;total:number}
export type Portfolio={cash:number;positions:Record<string,number>;trades:Trade[]}
export const INSTRUMENTS:readonly Instrument[]
export function newPortfolio():Portfolio
export function trade(state:Portfolio,id:string,side:'buy'|'sell',units:number):Portfolio
export function portfolioValue(state:Portfolio):number
export function fxScenario(amount:number,rate:number,fee:number):number
export function dripScenario(units:number,price:number,dividend:number):{distribution:number;additionalUnits:number}
