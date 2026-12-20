import {createServer} from 'node:http'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {render} from './route-replay.mjs'
import {miner} from './quantum-miner.mjs'

const page=`<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>TRYAMM • Quantum Miner</title>
<style>body{background:#061729;color:#eefafa;font:18px/1.5 system-ui;max-width:42rem;margin:7vh auto;padding:1rem}small{color:#7be9dc;letter-spacing:2px}h1{line-height:1.05}button{background:#79f0ce;color:#032537;font:bold 18px system-ui;width:100%;padding:1rem;border-radius:12px;border:0}button:disabled{opacity:.55}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:15px/1.6 monospace}meter{width:100%;height:24px}</style>
<small>TRYAMM / STREETVERSE</small><h1>Quantum Miner</h1>
<p>Local CPU simulation. Check all district previews, then record one demo block. No coins or billing.</p>
<button id="run">Run Super Regression</button>
<p id="message" role="status"></p><label>Simulated qubit · zero outcomes<meter id="bar" max="1024" value="0"></meter></label>
<a id="replay" hidden href="/replay" download="StreetVerse-Replay.html" style="color:#79f0ce;padding:12px 0">Download route replay</a><pre id="result"></pre><script src="/app.js"></script></html>`
const app=`const get=id=>document.getElementById(id)
async function request(start){
 get('run').disabled=true
 get('message').textContent=start?'Checking districts…':'Connecting…'
 try{
  const response=await fetch(start?'/mine':'/health', start?{method:'POST',headers:{'X-TRYAMM':'local'}}:{})
  if(!response.ok)throw Error(response.status===409?'Already running.':'Check failed. No new block.')
  const {last,busy}=await response.json()
  get('message').textContent=busy?'Running…':last?'Block '+last.height+' • '+last.cities+' districts • '+last.visits+' stops verified':'Ready'
  if(last){
   get('replay').hidden=false
   get('bar').value=last.histogram[0]
   get('result').textContent='Zero / one samples  '+last.histogram.join(' / ')+'\\nReceipt  '+last.id+'\\n'+last.finished
  }
 }catch(e){get('message').textContent=e.message}
 finally{get('run').disabled=false}
}
get('run').onclick=()=>request(true)
request(false)`
export function server(engine=miner()){
 return createServer(async(req,res)=>{
  const host='127.0.0.1:'+req.socket.localPort
  function send(code,data,type='application/json'){
   res.writeHead(code,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",'X-Content-Type-Options':'nosniff'})
   res.end(typeof data==='string'?data:JSON.stringify(data))
  }
  if(req.headers.host!==host||(req.headers.origin&&req.headers.origin!=='http://'+host))return send(403,{})
  if(req.method==='GET'){
   if(req.url==='/')return send(200,page,'text/html')
   if(req.url==='/app.js')return send(200,app,'text/javascript')
   if(req.url==='/replay'){
    const rows=engine.evidence()
    if(!rows)return send(404,{error:'Run regression first'})
    try{
     const html=await render(rows)
     res.setHeader('Content-Disposition','attachment; filename="StreetVerse-Replay.html"')
     return send(200,html,'text/html')
    }catch{return send(500,{error:'Route verification failed'})}
   }
   if(req.url==='/health')return send(200,engine.state())
  }
  if(req.method!=='POST'||req.url!=='/mine')return send(404,{})
  if(req.headers['x-tryamm']!=='local')return send(403,{})
  if(engine.state().busy)return send(409,{})
  try{await engine.mine();send(200,engine.state())}
  catch(e){console.error(e.message);send(500,{error:'Regression failed'})}
 })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)
 server().listen(8787,'127.0.0.1',()=>console.log('http://127.0.0.1:8787'))
