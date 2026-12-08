import test from 'node:test';
import assert from 'node:assert/strict';
import handler,{canonicalPassport} from '../api/quantum/passport-digest.js';
const valid={devices:['holotv','holofon','holotv'],handedness:'right',reducedMotion:false};
test('passport canonicalizes known devices and discards authority claims',()=>{
 assert.deepEqual(canonicalPassport({...valid,owner:'other',paymentAuthorized:true}),{version:1,devices:['holofon','holotv'],handedness:'right',reducedMotion:false});
});
test('passport rejects unsupported device and malformed preferences',()=>{
 for(const body of [null,[],{...valid,devices:['unknown']},{...valid,handedness:'invalid'},{...valid,reducedMotion:'false'},{...valid,devices:Array(11).fill('holotv')}])assert.throws(()=>canonicalPassport(body));
});
function response(){return {code:0,body:null,setHeader(){},status(code){this.code=code;return this},json(body){this.body=body;return this}}}
test('passport refuses unauthorized requests and unsupported methods',async()=>{
 const a=response();await handler({method:'POST',headers:{},body:valid},a);assert.equal(a.code,401);
 const b=response();await handler({method:'GET',headers:{}},b);assert.equal(b.code,405);
});
