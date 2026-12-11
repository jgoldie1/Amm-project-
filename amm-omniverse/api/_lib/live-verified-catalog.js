// Read-only bridge from authenticated LIVE rooms to verified digital commerce listings.
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export async function liveVerifiedCatalog({room,userId,read}){
 if(!room||!userId||room.status!=='open'||!UUID.test(String(room.host_user_id||''))||!UUID.test(String(userId)))return null;
 if(room.host_user_id!==userId&&room.visibility!=='public')return null;
 const owner=room.host_user_id;
 const rows=await read('commerce_listings',{query:{seller_user_id:'eq.'+owner,status:'eq.active',order:'updated_at.desc',limit:12}});
 const items=[];
 for(const row of (Array.isArray(rows)?rows:[]).slice(0,12)){
  const assetId=row?.attributes?.assetRegistryId;
  const priceCents=Math.round(Number(row?.price)*100);
  if(!row||row.seller_user_id!==owner||row.status!=='active'||row.listing_type!=='digital'||row.safety_flags?.blocked===true||row.attributes?.commerceKind!=='asset'||!UUID.test(String(row.id))||!UUID.test(String(assetId))||String(row.currency).toUpperCase()!=='USD'||!Number.isSafeInteger(priceCents)||priceCents<100||priceCents>500000)continue;
  const result=await read('commerce_asset_registry',{query:{id:'eq.'+assetId,owner_user_id:'eq.'+owner,provenance_status:'eq.verified',rights_status:'eq.verified',certification_status:'eq.verified',limit:1}});
  const asset=result?.[0];
  if(!asset||asset.id!==assetId||asset.owner_user_id!==owner||asset.provenance_status!=='verified'||asset.rights_status!=='verified'||asset.certification_status!=='verified')continue;
  items.push({id:row.id,title:String(row.title||'Digital asset').slice(0,160),priceCents,currency:'USD',kind:'digital-asset'});
  if(items.length===6)break;
 }
 return {items,scope:'host-owned-certified-digital-assets',checkoutEnabled:false,sponsorshipVerified:false};
}
