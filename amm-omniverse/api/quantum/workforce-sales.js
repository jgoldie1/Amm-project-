import {prepareSalesDraft,employeeOffers,employeeMarketplaceDraft} from '../../src/agents/salesWorkforce.mjs';
import {catalog,products,priceFor} from '../_lib/workforce-catalog.mjs';
export default function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method==='GET')return res.status(200).json({catalog:catalog.map(t=>({...t,priceCents:priceFor(t.id)})),products,employeeOffers,purchaseEnabled:false});
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
 try{
 const raw=typeof req.body==='string'?req.body:JSON.stringify(req.body);
 if(!raw||raw.length>4096)return res.status(413).json({error:'Request too large'});
 const b=JSON.parse(raw);
 if(b.action==='proposal')return res.status(200).json(prepareSalesDraft(b,catalog,products,priceFor));
 if(b.action==='employee')return res.status(200).json(employeeMarketplaceDraft(b.id));
 return res.status(400).json({error:'Unknown action'});
 }catch{return res.status(400).json({error:'Invalid draft request'});}
}
