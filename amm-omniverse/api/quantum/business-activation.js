import {businessActivationDraft} from '../../src/agents/businessActivation.mjs';
export default function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
 try{const raw=typeof req.body==='string'?req.body:JSON.stringify(req.body);if(!raw||raw.length>4096)return res.status(413).json({error:'Invalid request size'});return res.status(200).json(businessActivationDraft(JSON.parse(raw)))}catch{return res.status(400).json({error:'Invalid activation draft'})}
}
