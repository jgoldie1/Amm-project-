// First-party merchant domain primitives. Pure functions, no network or payments.
// Trusted server must establish actor identity and tenant membership independently.
const id = v => { if(typeof v !== 'string' || !/^[A-Za-z0-9_-]{1,100}$/.test(v)) throw new TypeError('Invalid identifier'); return v; };
const str = v => { if(typeof v !== 'string' || !v.trim() || v.length>500) throw new TypeError('Invalid text'); return v.trim(); };
const money = n => { if(!Number.isSafeInteger(n)||n<0) throw new RangeError('Invalid cents'); return n; };
const count = money;
const scoped = (tenant, record) => { if(id(tenant)!==id(record.tenantId)) throw new Error('Tenant mismatch'); return record; };
const lanes = new Set(['global','black-business-directory','hebrew-israelite-marketplace','small-business-directory']);
export function merchantEngine(tenantId, input) {
  const categories=[...new Set(input.voluntaryCategories??['global'])];
  if(!categories.every(x=>lanes.has(x))) throw new Error('Unknown directory');
  return {tenantId:id(tenantId),merchantId:id(input.merchantId),displayName:str(input.displayName),categories,status:'pending-review'};
}
export function businessMatchmaker(query, merchants) {
  const terms=str(query).toLowerCase().split(/\s+/);
  return merchants.filter(m=>m.status==='published' && terms.every(t=>String(m.displayName+' '+(m.publicDescription??'')).toLowerCase().includes(t))).map(m=>({merchantId:id(m.merchantId),displayName:str(m.displayName)}));
}
export function procurementNetwork(tenantId, request) {
  scoped(tenantId,request);
  return {tenantId,requestId:id(request.requestId),description:str(request.description),quantity:count(request.quantity),budgetCents:money(request.budgetCents),status:'draft'};
}
export function affiliateEngine(tenantId, sale) {
  scoped(tenantId,sale);
  const bps=count(sale.commissionBps);
  if(bps>10000) throw new RangeError('Invalid rate');
  const cents=money(sale.netCents);
  const commissionCents=Number(BigInt(cents)*BigInt(bps)/10000n);
  return {tenantId,saleId:id(sale.saleId),referrerId:id(sale.referrerId),commissionCents,status:'pending-review',payable:false};
}
export function advertisingExchange(tenantId, campaign) {
  scoped(tenantId,campaign);
  return {tenantId,campaignId:id(campaign.campaignId),budgetCents:money(campaign.budgetCents),label:'Sponsored',status:'draft',spendAuthorized:false};
}
export function vendorGuardian(tenantId, controls) {
  if(!Array.isArray(controls)||!controls.length) throw new Error('Missing control inventory');
  const ids=new Set();
  for(const c of controls){scoped(tenantId,c);if(ids.has(id(c.controlId)))throw new Error('Duplicate control');ids.add(c.controlId);if(!['passed','failed','blocked','skipped'].includes(c.outcome))throw new Error('Invalid outcome');}
  return {tenantId,total:controls.length,passed:controls.filter(c=>c.outcome==='passed').length,failed:controls.filter(c=>c.outcome==='failed').length,blocked:controls.filter(c=>c.outcome==='blocked').length,skipped:controls.filter(c=>c.outcome==='skipped').length,ready:controls.every(c=>c.outcome==='passed')};
}
export function marketplaceGuardian(tenantId, order) {
  scoped(tenantId,order);
  const total=money(order.totalCents), refunded=money(order.refundedCents);
  const sum=order.lines.reduce((n,l)=>n+BigInt(money(l.unitCents))*BigInt(count(l.quantity)),0n)+BigInt(money(order.taxCents))+BigInt(money(order.shippingCents))-BigInt(money(order.discountCents));
  return {orderId:id(order.orderId),balanced:sum===BigInt(total)&&refunded<=total,sandboxRequired:true};
}
export function merchantAnalytics(tenantId, events) {
  const seen=new Set();let views=0,orders=0;let net=0n;
  for(const e of events){scoped(tenantId,e);if(seen.has(id(e.eventId)))throw new Error('Duplicate event');seen.add(e.eventId);
    if(e.kind==='view')views++;else if(e.kind==='order'){orders++;net+=BigInt(money(e.cents));}else if(e.kind==='refund')net-=BigInt(money(e.cents));else throw new Error('Unknown event');}
  return {views,orders,netCents:net.toString(),ordersPerView:views?orders/views:null};
}
export function communityRewards(tenantId, purchase) {
  scoped(tenantId,purchase);
  return {purchaseId:id(purchase.purchaseId),points:Math.floor(money(purchase.eligibleCents)/100),status:'pending-review',redeemable:false};
}
export function globalTradeEngine(tenantId, shipment) {
  scoped(tenantId,shipment);
  const country=v=>{if(typeof v!=='string'||!/^[A-Z]{2}$/.test(v))throw new Error('Country code required');return v;};
  return {shipmentId:id(shipment.shipmentId),origin:country(shipment.origin),destination:country(shipment.destination),declaredCents:money(shipment.declaredCents),status:'compliance-review-required',dispatchAuthorized:false};
}
export function businessAcademy(tenantId, course) {
  scoped(tenantId,course);
  const required=new Set(course.required.map(id)), complete=new Set(course.completed.map(id));
  if(!required.size||[...complete].some(x=>!required.has(x)))throw new Error('Invalid curriculum');
  return {courseId:id(course.courseId),required:required.size,completed:complete.size,complete:complete.size===required.size};
}
export function merchantRecovery(tenantId, incident) {
  scoped(tenantId,incident);
  const hash=incident.backupSha256;
  if(typeof hash!=='string'||!/^[a-f0-9]{64}$/.test(hash))throw new Error('Backup digest required');
  return {incidentId:id(incident.incidentId),backupSha256:hash,status:'awaiting-restore-verification-and-approval',restoreAuthorized:false};
}
