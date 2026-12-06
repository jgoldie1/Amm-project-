import test from 'node:test'
import assert from 'node:assert/strict'
import {createTicketHandler} from '../api/support/tickets.js'
const id='11111111-1111-4111-8111-111111111111'
function response(){return {headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(data){this.data=data;return this}}}
const body={requestId:id,subject:'Website help',description:'Please help with my website domain.',category:'website-setup'}
test('inactive service does not authenticate or claim a ticket exists',async()=>{
 const h=createTicketHandler({enabled:()=>false,userFor:()=>assert.fail('auth should not run')});const res=response();await h({method:'POST',body},res);assert.equal(res.code,503);assert.equal(res.data.state,'NOT_ACTIVATED');assert.equal(res.data.ticket,undefined)
})
test('authentication is required before reading tickets',async()=>{
 const h=createTicketHandler({enabled:()=>true,userFor:(_req,res)=>{res.status(401).json({error:'Sign in'});return null},rest:()=>assert.fail('no database read')});const res=response();await h({method:'GET'},res);assert.equal(res.code,401)
})
test('ticket history is scoped to authenticated owner',async()=>{
 let query;const h=createTicketHandler({enabled:()=>true,userFor:async()=>({id:'owner'}),rest:async(_table,options)=>{query=options.query;return []}});const res=response();await h({method:'GET',query:{user_id:'other'}},res);assert.equal(query.user_id,'eq.owner');assert.deepEqual(res.data.tickets,[])
})
test('create ignores client ownership and status and confirms only stored rows',async()=>{
 let inserted;const h=createTicketHandler({enabled:()=>true,userFor:async()=>({id:'owner'}),rest:async(_table,options)=>{if(options.method==='POST'){inserted=options.body;return [{...inserted,id,created_at:'2026-10-19'}]}return []}});const res=response();await h({method:'POST',body:{...body,user_id:'other',status:'resolved'}},res);assert.equal(res.code,201);assert.equal(inserted.user_id,'owner');assert.equal(inserted.status,'open');assert.equal(res.data.ticket.reference,'TRY-'+id)
})
test('retry returns original ticket without duplicate insertion',async()=>{
 let inserts=0;const row={id,subject:body.subject,description:body.description,category:body.category,status:'open'};const h=createTicketHandler({enabled:()=>true,userFor:async()=>({id:'owner'}),rest:async(_table,options)=>{if(options.method==='POST')inserts++;return [row]}});const res=response();await h({method:'POST',body},res);assert.equal(res.code,200);assert.equal(inserts,0);assert.equal(res.data.replayed,true)
})
test('service outage never returns a submitted ticket',async()=>{
 const h=createTicketHandler({enabled:()=>true,userFor:async()=>({id:'owner'}),rest:async()=>{throw new Error('402')}});const res=response();await h({method:'POST',body},res);assert.equal(res.code,503);assert.equal(res.data.ticket,undefined)
})
test('changed content cannot reuse an already submitted request ID',async()=>{
 const h=createTicketHandler({enabled:()=>true,userFor:async()=>({id:'owner'}),rest:async()=>[{subject:'Different',description:body.description,category:body.category}]});const res=response();await h({method:'POST',body},res);assert.equal(res.code,409)
})

test('ordinary customer cannot load operator queue',async()=>{
 const h=createTicketHandler({enabled:()=>true,userFor:async()=>({id:'owner'}),rest:()=>assert.fail('operator query must be denied')});const res=response();await h({method:'GET',query:{queue:'1'}},res);assert.equal(res.code,403)
})
test('ordinary customer cannot change status or publish a reply',async()=>{
 const h=createTicketHandler({enabled:()=>true,userFor:async()=>({id:'owner'}),rest:()=>assert.fail('no update allowed')});const res=response();await h({method:'PATCH',body:{ticketId:id,status:'resolved',reply:'done'}},res);assert.equal(res.code,403)
})
test('operator queue receives descriptions only after authorization',async()=>{
 let query;const h=createTicketHandler({enabled:()=>true,userFor:async()=>({id:'staff',app_metadata:{role:'support'}}),rest:async(_table,options)=>{query=options.query;return [{id,description:'Help needed',status:'open'}]}});const res=response();await h({method:'GET',query:{queue:'1'}},res);assert.equal(res.code,200);assert.equal(query.user_id,undefined);assert.equal(res.data.tickets[0].description,'Help needed')
})
test('authorized operator update records actor and returns confirmed reply',async()=>{
 let bodySaved;const h=createTicketHandler({enabled:()=>true,userFor:async()=>({id:'staff',app_metadata:{role:'support'}}),rest:async(_table,options)=>{bodySaved=options.body;return [{...options.body,id}]}});const res=response();await h({method:'PATCH',body:{ticketId:id,status:'waiting_customer',reply:'Please confirm your domain.'}},res);assert.equal(res.code,200);assert.equal(bodySaved.updated_by,'staff');assert.equal(res.data.ticket.reply,'Please confirm your domain.')
})


test('concurrent duplicate insert returns existing ticket as replay',async()=>{
 let reads=0,inserts=0;
 const row={id,...body,status:'open'};
 const h=createTicketHandler({enabled:()=>true,userFor:async()=>({id:'owner'}),rest:async(_table,options)=>{
  if(options.method==='POST'){inserts++;throw Object.assign(new Error('duplicate'),{details:{code:'23505'}})}
  reads++;assert.equal(options.query.user_id,'eq.owner');assert.equal(options.query.client_request_id,'eq.'+id);return reads===1?[]:[row]
 }});
 const res=response();await h({method:'POST',body},res);
 assert.equal(res.code,200);assert.equal(res.data.replayed,true);assert.equal(res.data.ticket.reference,'TRY-'+id);assert.equal(inserts,1);assert.equal(reads,2)
})
test('concurrent conflicting content is rejected without confirming submission',async()=>{
 let reads=0;
 const h=createTicketHandler({enabled:()=>true,userFor:async()=>({id:'owner'}),rest:async(_table,options)=>{
  if(options.method==='POST')throw Object.assign(new Error('duplicate'),{details:{code:'23505'}});
  return ++reads===1?[]:[{id,...body,subject:'Different'}]
 }});
 const res=response();await h({method:'POST',body},res);
 assert.equal(res.code,409);assert.equal(res.data.ticket,undefined)
})


const delegatedUser=(role='ticket-agent',aal='aal2',assigned=[id])=>({id:'delegated-staff',app_metadata:{role,routine_support_ticket_ids:assigned},__security:{aal}})
test('delegated queue requires MFA and server-managed assignments',async()=>{
 for(const user of [delegatedUser('ticket-agent','aal1'),delegatedUser('ticket-agent','aal2',[]),{id:'staff',user_metadata:{role:'ticket-agent',routine_support_ticket_ids:[id]},__security:{aal:'aal2'}}]){
  const h=createTicketHandler({enabled:()=>true,userFor:async()=>user,rest:()=>assert.fail('must not query private tickets')})
  const res=response();await h({method:'GET',query:{queue:'1'}},res);assert.equal(res.code,403)
 }
})
test('delegated queue is restricted to explicitly assigned routine ticket IDs',async()=>{
 const h=createTicketHandler({enabled:()=>true,userFor:async()=>delegatedUser(),rest:async(_table,{query})=>{
  assert.equal(query.id,'in.('+id+')');assert.equal(query.category,'in.(website-setup,technical,accessibility)');return []
 }})
 const res=response();await h({method:'GET',query:{queue:'1',category:'billing'}},res);assert.equal(res.code,200)
})
test('junior agent cannot resolve or update an unassigned ticket',async()=>{
 const h=createTicketHandler({enabled:()=>true,userFor:async()=>delegatedUser(),rest:()=>assert.fail('must not write')})
 for(const body of [{ticketId:id,status:'resolved'},{ticketId:'22222222-2222-4222-8222-222222222222',status:'waiting_customer'}]){
  const res=response();await h({method:'PATCH',body},res);assert.equal(res.code,403)
 }
})
test('delegated update enforces category and current status in database query',async()=>{
 const h=createTicketHandler({enabled:()=>true,userFor:async()=>delegatedUser(),rest:async(_table,{query,body})=>{
  assert.equal(query.id,'eq.'+id);assert.equal(query.category,'in.(website-setup,technical,accessibility)');assert.equal(query.status,'in.(open,in_review,waiting_customer)');assert.equal(body.updated_by,'delegated-staff');return []
 }})
 const res=response();await h({method:'PATCH',body:{ticketId:id,status:'waiting_customer',reply:'Please clarify.'}},res);assert.equal(res.code,404)
})
test('senior agent may resolve an assigned routine ticket',async()=>{
 const h=createTicketHandler({enabled:()=>true,userFor:async()=>delegatedUser('senior-ticket-agent'),rest:async(_table,{query,body})=>{
  assert.equal(query.category,'in.(website-setup,technical,accessibility)');assert.equal(body.status,'resolved');return [{id,...body}]
 }})
 const res=response();await h({method:'PATCH',body:{ticketId:id,status:'resolved'}},res);assert.equal(res.code,200)
})


test('authorized queue returns advisory routing without granting payment or assignment authority',async()=>{
 const h=createTicketHandler({enabled:()=>true,userFor:async()=>({id:'staff',app_metadata:{role:'support'}}),rest:async()=>[{id,category:'billing',status:'open',description:'Private issue'}]})
 const res=response();await h({method:'GET',query:{queue:'1'}},res)
 assert.equal(res.code,200);const t=res.data.tickets[0].triage
 assert.equal(t.queue,'financial-human-review');assert.equal(t.priority,'sensitive');assert.equal(t.humanReviewRequired,true);assert.equal(t.automaticAssignment,false);assert.equal(t.paymentAuthority,false);assert.equal(t.advisoryOnly,true)
})
test('customer history does not expose internal triage or operator-only description',async()=>{
 const h=createTicketHandler({enabled:()=>true,userFor:async()=>({id:'owner'}),rest:async()=>[{id,category:'technical',description:'Private issue',status:'open'}]})
 const res=response();await h({method:'GET'},res);assert.equal(res.code,200);assert.equal(res.data.tickets[0].triage,undefined);assert.equal(res.data.tickets[0].description,undefined)
})
test('unclassified requests default to human review',async()=>{
 const {adviseSupportTriage}=await import('../api/_lib/support-triage.js')
 assert.equal(adviseSupportTriage('unknown').queue,'human-review')
 for(const category of ['website-setup','technical','accessibility','billing','other']){
  const t=adviseSupportTriage(category);assert.equal(t.humanReviewRequired,true);assert.equal(t.automaticAssignment,false);assert.equal(t.paymentAuthority,false)
 }
})

test('adversarial category names always fail closed to human review',async()=>{
 const {adviseSupportTriage}=await import('../api/_lib/support-triage.js')
 for(const category of ['__proto__','constructor','toString','hasOwnProperty',null,{},['billing']]){
  const result=adviseSupportTriage(category);assert.equal(result.queue,'human-review');assert.equal(result.humanReviewRequired,true);assert.equal(result.paymentAuthority,false)
 }
})
