import assert from 'node:assert/strict'
import test from 'node:test'
import answer from '../api/ai/answer.js'
import health from '../api/ai/health.js'

async function request(handler, req) {
  let status
  let payload
  await handler(req, {
    setHeader() {},
    status(code) {status=code;return this},
    json(body) {payload=body},
  })
  return {status,payload}
}

test('existing key alias supports authenticated direct OpenAI with no silent fallback', async t => {
  for (const [name,value] of Object.entries({
    OPENAI_API_KEY:'',open_ai_keys:'test-only',VITE_SUPABASE_URL:'https://hologpt.test.invalid',
  })) {
    const previous=process.env[name]
    process.env[name]=value
    t.after(()=>{if(previous===undefined)delete process.env[name];else process.env[name]=previous})
  }
  let failProvider=false
  const providerFetch=t.mock.method(globalThis,'fetch',async (url,options)=>{
    if(url==='https://hologpt.test.invalid/auth/v1/user')return Response.json({id:'hologpt-test'})
    assert.equal(url,'https://api.openai.com/v1/responses')
    assert.equal(options.headers.authorization,'Bearer test-only')
    const body=JSON.parse(options.body)
    assert.equal(body.store,false)
    assert.match(body.input.at(-1).content,/TRYAMM advisory role: LyonsTec AI/)
    return failProvider ? Response.json({error:{message:'private provider failure'}},{status:500})
      : Response.json({output_text:'Ready',model:'test-model'})
  })
  assert.equal((await request(health,{method:'GET'})).payload.providers.openai,true)
  const req={method:'POST',body:{question:'Test',providerPreference:'openai',sourceMode:'fast',role:'lyons'}}
  assert.equal((await request(answer,{...req,headers:{}})).status,401)
  assert.equal((await request(answer,{...req,headers:{},body:{...req.body,role:'__proto__'}})).status,400)
  assert.equal(providerFetch.mock.callCount(),0)
  const authenticated={...req,headers:{authorization:'Bearer test-session'}}
  const success=await request(answer,authenticated)
  assert.equal(success.status,200)
  assert.equal(success.payload.provider,'openai')
  assert.equal(success.payload.agent,'LyonsTec AI')
  assert.equal(success.payload.sourceMode,'fast')
  failProvider=true
  const failure=await request(answer,authenticated)
  assert.equal(failure.status,502)
  assert.equal(providerFetch.mock.callCount(),4)
  assert.doesNotMatch(failure.payload.error,/private provider/)
})
