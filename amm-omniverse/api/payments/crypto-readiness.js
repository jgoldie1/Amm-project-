import {requireUser} from '../_lib/security.js';
import {json} from '../_lib/supabase-admin.js';
import {cryptoCheckoutReadiness,cryptoIntegrationCatalog} from '../_lib/crypto-checkout-policy.js';
export default async function handler(req,res){
 if(req.method!=='GET')return json(res,405,{error:'Method not allowed'});
 const user=await requireUser(req,res);if(!user)return;
 return json(res,200,{ok:true,...cryptoCheckoutReadiness(),catalog:cryptoIntegrationCatalog(),message:'Crypto checkout is not activated; provider eligibility and settlement verification required.'});
}
