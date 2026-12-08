// In-memory simulated execution only. No broker, network, persistence or live funds.
import {INSTRUMENTS} from './omniExchangePaper.mjs'
const ids=new Set(INSTRUMENTS.map(x=>x.id))
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max
export function createStreamingPaperEngine({now=Date.now,initialCash=1000000,maxOrderCents=10000,maxAgeMs=5000,maxOrders=1000}={}){
 if(!int(initialCash,100,100000000)||!int(maxOrderCents,1,1000000)||!int(maxAgeMs,100,60000)||!int(maxOrders,1,10000))throw Error('Invalid simulated limits')
 let cash=initialCash,stopped=false,positions=new Map(),quotes=new Map(),orders=new Map()
 function ingest(q){
  if(!q||!ids.has(q.id)||!int(q.sequence,1,Number.MAX_SAFE_INTEGER)||!int(q.time,0,Number.MAX_SAFE_INTEGER)||!int(q.bid,1,10000000)||!int(q.ask,q.bid,10000000))return false
  const t=now(),prior=quotes.get(q.id)
  if(q.time>t||t-q.time>maxAgeMs||(prior&&(q.sequence<=prior.sequence||q.time<prior.time)))return false
  quotes.set(q.id,{id:q.id,sequence:q.sequence,time:q.time,bid:q.bid,ask:q.ask});return true
 }
 function execute(order){
  if(!order||typeof order.key!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(order.key)||!ids.has(order.id)||!['buy','sell'].includes(order.side)||!int(order.units,1,10000)||!int(order.quoteSequence,1,Number.MAX_SAFE_INTEGER))throw Error('Invalid simulated order')
  const fingerprint=JSON.stringify([order.id,order.side,order.units,order.quoteSequence])
  const existing=orders.get(order.key)
  if(existing){if(existing.fingerprint!==fingerprint)throw Error('Order key conflict');return {...existing.result}}
  if(stopped||orders.size>=maxOrders)throw Error('Paper engine stopped or full')
  const q=quotes.get(order.id),t=now()
  if(!q||q.sequence!==order.quoteSequence||q.time>t||t-q.time>maxAgeMs)throw Error('Quote unavailable or stale')
  const price=order.side==='buy'?q.ask:q.bid,notional=price*order.units,fee=Math.ceil(notional/1000),held=positions.get(order.id)||0
  if(notional>maxOrderCents)throw Error('Order limit exceeded')
  const nextCash=cash+(order.side==='buy'?-notional:notional)-fee,nextHeld=held+(order.side==='buy'?order.units:-order.units)
  if(nextCash<0||nextHeld<0)throw Error('Insufficient virtual holdings')
  const result=Object.freeze({paperOnly:true,realMoney:false,key:order.key,id:order.id,side:order.side,units:order.units,price,fee,cash:nextCash,held:nextHeld})
  // All checks precede synchronous in-process commit. Not durable/distributed atomicity.
  cash=nextCash;positions.set(order.id,nextHeld);orders.set(order.key,{fingerprint,result})
  return {...result}
 }
 return {ingest,execute,stop(){stopped=true},snapshot(){return {paperOnly:true,realMoney:false,cash,positions:Object.fromEntries(positions),orders:orders.size,stopped}}}
}
