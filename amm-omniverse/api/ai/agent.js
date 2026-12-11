import answer from './answer.js'

export default function handler(req,res){
  return answer({
    method:req.method,
    headers:req.headers,
    body:{...req.body,role:String(req.body?.role||'hologpt').toLowerCase()},
  },res)
}
