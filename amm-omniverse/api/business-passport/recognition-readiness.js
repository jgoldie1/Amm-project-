import {requireUser} from '../_lib/security.js'
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='GET')return res.status(405).json({error:'Method not allowed'})
 const user=await requireUser(req,res);if(!user)return
 return res.status(200).json({ok:true,recognitionEnabled:false,uploadEnabled:false,publicationEnabled:false,state:'PROVIDER_AND_PRIVATE_STORAGE_REQUIRED',message:'Manual owner review remains available. Automatic recognition requires verified consent storage, private asset access and a budget-limited server provider.'})
}
