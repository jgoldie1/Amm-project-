import {requireUser} from '../_lib/security.js'
import {checkPrintProvider} from '../_lib/print-provider-health.js'
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='GET')return res.status(405).json({error:'Method not allowed'})
 try{
  const user=await requireUser(req,res);if(!user)return
  if(!['owner','admin'].includes(user.app_metadata?.role))return res.status(403).json({error:'Authorized administrator required'})
  const providers=await Promise.all(['printful','bookvault'].map(p=>checkPrintProvider(p)))
  return res.status(200).json({providers,liveFulfillment:false})
 }catch{return res.status(503).json({error:'Provider health unavailable'})}
}
