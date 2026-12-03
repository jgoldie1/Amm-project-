import {json} from '../_lib/supabase-admin.js'
import {marketReady,fetchQuote,markets} from '../_lib/omniexchange-quotes.js'
const cache=new Map(),pending=new Map()
const TTL=15*60*1000
export default async function handler(req,res){
 if(req.method!=='GET'){res.setHeader('Allow','GET');return json(res,405,{error:'method_not_allowed'})}
 const q=req.query||{}
 if(Object.keys(q).some(k=>!['symbol'].includes(k)))return json(res,400,{error:'unexpected_query'})
 if(q.symbol===undefined)return json(res,200,{enabled:marketReady(),configuration:{keyConfigured:Boolean(process.env.ALPHA_VANTAGE_API_KEY?.trim()),marketDataEnabled:process.env.OMNIEXCHANGE_MARKET_DATA_ENABLED==='true',licenseVerified:process.env.OMNIEXCHANGE_DATA_LICENSE_VERIFIED==='true'},symbols:Object.keys(markets),realTrading:false})
 if(typeof q.symbol!=='string'||!Object.hasOwn(markets,q.symbol))return json(res,400,{error:'unsupported_symbol'})
 if(!marketReady())return json(res,503,{error:'market_data_disabled'})
 const symbol=q.symbol
 try{
 const hit=cache.get(symbol)
 if(hit&&Date.now()-hit.at<TTL)return json(res,200,{quote:hit.quote})
 if(!pending.has(symbol))pending.set(symbol,fetchQuote(symbol).then(quote=>{cache.set(symbol,{quote,at:Date.now()});return quote}).finally(()=>pending.delete(symbol)))
 return json(res,200,{quote:await pending.get(symbol)})
 }catch{return json(res,502,{error:'market_data_unavailable'})}
}
