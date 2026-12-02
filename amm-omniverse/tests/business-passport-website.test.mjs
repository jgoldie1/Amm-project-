import test from 'node:test'
import assert from 'node:assert/strict'
import {compileBusinessPreview} from '../src/commerce/businessPassportWebsite.mjs'
const p={status:'approved',businessName:'<script>alert(1)</script>',consent:{permitsAiDraft:true,authorizedBy:'Owner'},extractedFacts:[{field:'product',value:'Approved item',ownerDecision:'accepted'},{field:'product',value:'Rejected item',ownerDecision:'rejected'}]}
test('approved preview escapes markup and excludes rejected facts',()=>{const html=compileBusinessPreview(p);assert.ok(html.includes('&lt;script&gt;'));assert.ok(!html.includes('<script>'));assert.ok(html.includes('Approved item'));assert.ok(!html.includes('Rejected item'));assert.ok(html.includes('No orders, payments or publication enabled'))})
test('unapproved and revoked drafts fail closed',()=>{assert.throws(()=>compileBusinessPreview({...p,status:'draft'}));assert.throws(()=>compileBusinessPreview({...p,consent:{...p.consent,revokedAt:'now'}}));assert.throws(()=>compileBusinessPreview({...p,consent:{...p.consent,permitsAiDraft:false}}))})
