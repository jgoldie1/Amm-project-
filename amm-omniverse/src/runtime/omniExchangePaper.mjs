// Fictional educational market. No network, custody, real money or execution adapters.
export const INSTRUMENTS=Object.freeze([
 Object.freeze({id:'DEMO-A',name:'Example retail business',price:1025}),
 Object.freeze({id:'DEMO-B',name:'Example manufacturing business',price:510}),
 Object.freeze({id:'DEMO-C',name:'Example technology business',price:420}),
 Object.freeze({id:'DEMO-ETF',name:'Example diversified fund',price:2500}),
 Object.freeze({id:'DEMO-FX',name:'Example currency exposure unit',price:110})
])
const MAX_UNITS=10000
export function newPortfolio(){return {cash:1000000,positions:{},trades:[]}}
export function trade(state,id,side,units){
 const instrument=INSTRUMENTS.find(x=>x.id===id)
 if(!instrument||!['buy','sell'].includes(side)||!Number.isSafeInteger(units)||units<1||units>MAX_UNITS)throw Error('Invalid simulated order')
 const held=state.positions[id]||0,cost=instrument.price*units
 if(side==='buy'&&cost>state.cash)throw Error('Insufficient virtual cash')
 if(side==='sell'&&units>held)throw Error('Insufficient virtual units')
 const delta=side==='buy'?units:-units
 return {cash:state.cash-delta*instrument.price,positions:{...state.positions,[id]:held+delta},trades:[...state.trades,{id,side,units,price:instrument.price,total:cost}]}
}
export function portfolioValue(state){return state.cash+INSTRUMENTS.reduce((sum,x)=>sum+(state.positions[x.id]||0)*x.price,0)}
export function fxScenario(amount,rate,fee){
 if(![amount,rate,fee].every(Number.isFinite)||amount<=0||amount>100000||rate<=0||rate>10000||fee<0||fee>amount)throw Error('Invalid fictional quote')
 return Math.round((amount-fee)*rate*100)/100
}
export function dripScenario(units,price,dividend){
 if(![units,price,dividend].every(Number.isFinite)||units<0||units>100000||price<=0||dividend<0||dividend>price)throw Error('Invalid fictional dividend')
 return {distribution:units*dividend,additionalUnits:units*dividend/price}
}
