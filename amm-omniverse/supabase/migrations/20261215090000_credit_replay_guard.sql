-- Draft: credit transaction replay hardening. Apply only after staging concurrency tests.
-- Retains legacy source IDs to avoid accidentally charging previously submitted requests again.
create or replace function public.spend_tryamm_credits(
  p_user_id uuid,p_units bigint,p_source_id text,p_metadata jsonb default '{}'::jsonb
) returns jsonb
language plpgsql
security definer
set search_path=public
as $$
declare
  v_wallet public.tryamm_credit_wallets%rowtype;
  v_holo bigint:=0;
  v_play bigint:=0;
  v_item_id text:=coalesce(p_metadata->>'itemId','');
  v_entitlement_type text:=coalesce(p_metadata->>'kind','digital-utility');
  v_funding jsonb:='{}'::jsonb;
  v_prior public.tryamm_credit_entitlements%rowtype;
  v_prior_units bigint;
begin
  if p_user_id is null or p_units is null or p_units<=0 or coalesce(p_source_id,'')='' then raise exception 'invalid_credit_spend'; end if;
  if v_item_id='' then raise exception 'credit_item_id_required'; end if;
  -- Serialize the same source across both spend functions before examining receipts.
  if p_source_id !~ '^[A-Za-z0-9:_-]{1,96}  if v_wallet.status<>'active' or v_wallet.play_refund_debt_units>0 then raise exception 'credit_wallet_not_spendable'; end if;
  if v_wallet.holo_earned_units+v_wallet.play_purchased_units<p_units then raise exception 'insufficient_tryamm_credits'; end if;

  v_holo:=least(v_wallet.holo_earned_units,p_units);
  v_play:=p_units-v_holo;

  update public.tryamm_credit_wallets
  set holo_earned_units=holo_earned_units-v_holo,
      play_purchased_units=play_purchased_units-v_play,
      lifetime_spent=lifetime_spent+p_units,
      updated_at=now()
  where user_id=p_user_id;

  if v_holo>0 then
    insert into public.tryamm_credit_ledger(user_id,bucket,event_type,units,source_type,source_id,idempotency_key,metadata)
    values(p_user_id,'HOLO_EARNED','SPEND',-v_holo,'spend',p_source_id,'spend:'||p_source_id||':holo',coalesce(p_metadata,'{}'::jsonb));
  end if;
  if v_play>0 then
    insert into public.tryamm_credit_ledger(user_id,bucket,event_type,units,source_type,source_id,idempotency_key,metadata)
    values(p_user_id,'PLAY_PURCHASED','SPEND',-v_play,'spend',p_source_id,'spend:'||p_source_id||':play',coalesce(p_metadata,'{}'::jsonb));
    v_funding:=public.allocate_tryamm_play_credit_spend(p_user_id,v_play,p_source_id);
  end if;

  insert into public.tryamm_credit_entitlements(user_id,item_id,entitlement_type,source_id,metadata)
  values(p_user_id,v_item_id,v_entitlement_type,p_source_id,
    coalesce(p_metadata,'{}'::jsonb)||jsonb_build_object('holoUnits',v_holo,'playUnits',v_play,'fundingAllocation',v_funding));

  return jsonb_build_object(
    'duplicate',false,'spentUnits',p_units,'holoUsed',v_holo,'playUsed',v_play,
    'holoCredits',v_wallet.holo_earned_units-v_holo,'playCredits',v_wallet.play_purchased_units-v_play,
    'itemId',v_item_id,'fundingAllocation',v_funding
  );
end;
$$; then raise exception 'invalid_credit_reference'; end if;
  perform pg_advisory_xact_lock(hashtextextended('tryamm-credit:'||p_source_id,0));
  insert into public.tryamm_credit_wallets(user_id) values(p_user_id) on conflict do nothing;
  select * into v_wallet from public.tryamm_credit_wallets where user_id=p_user_id for update;
  if exists(select 1 from public.tryamm_credit_entitlements where source_id=p_source_id and user_id<>p_user_id)
     or exists(select 1 from public.tryamm_creator_credit_purchases where source_id=p_source_id)
     or exists(select 1 from public.tryamm_credit_ledger where source_id=p_source_id and event_type='SPEND' and (user_id<>p_user_id or source_type<>'spend')) then
    raise exception 'credit_reference_conflict';
  end if;
  select * into v_prior from public.tryamm_credit_entitlements where user_id=p_user_id and source_id=p_source_id;
  if found then
    select coalesce(-sum(units),0) into v_prior_units from public.tryamm_credit_ledger
      where user_id=p_user_id and source_id=p_source_id and source_type='spend' and event_type='SPEND';
    if v_prior.item_id is distinct from v_item_id or v_prior_units is distinct from p_units then raise exception 'credit_reference_conflict'; end if;
    return jsonb_build_object('duplicate',true,'holoCredits',v_wallet.holo_earned_units,'playCredits',v_wallet.play_purchased_units,'spentUnits',v_prior_units,'itemId',v_prior.item_id,'entitlementId',v_prior.id,'entitlementStatus',v_prior.status);
  end if;
  if exists(select 1 from public.tryamm_credit_ledger where source_id=p_source_id and event_type='SPEND') then raise exception 'credit_reference_conflict'; end if;
  if v_wallet.status<>'active' or v_wallet.play_refund_debt_units>0 then raise exception 'credit_wallet_not_spendable'; end if;
  if v_wallet.holo_earned_units+v_wallet.play_purchased_units<p_units then raise exception 'insufficient_tryamm_credits'; end if;

  v_holo:=least(v_wallet.holo_earned_units,p_units);
  v_play:=p_units-v_holo;

  update public.tryamm_credit_wallets
  set holo_earned_units=holo_earned_units-v_holo,
      play_purchased_units=play_purchased_units-v_play,
      lifetime_spent=lifetime_spent+p_units,
      updated_at=now()
  where user_id=p_user_id;

  if v_holo>0 then
    insert into public.tryamm_credit_ledger(user_id,bucket,event_type,units,source_type,source_id,idempotency_key,metadata)
    values(p_user_id,'HOLO_EARNED','SPEND',-v_holo,'spend',p_source_id,'spend:'||p_source_id||':holo',coalesce(p_metadata,'{}'::jsonb));
  end if;
  if v_play>0 then
    insert into public.tryamm_credit_ledger(user_id,bucket,event_type,units,source_type,source_id,idempotency_key,metadata)
    values(p_user_id,'PLAY_PURCHASED','SPEND',-v_play,'spend',p_source_id,'spend:'||p_source_id||':play',coalesce(p_metadata,'{}'::jsonb));
    v_funding:=public.allocate_tryamm_play_credit_spend(p_user_id,v_play,p_source_id);
  end if;

  insert into public.tryamm_credit_entitlements(user_id,item_id,entitlement_type,source_id,metadata)
  values(p_user_id,v_item_id,v_entitlement_type,p_source_id,
    coalesce(p_metadata,'{}'::jsonb)||jsonb_build_object('holoUnits',v_holo,'playUnits',v_play,'fundingAllocation',v_funding));

  return jsonb_build_object(
    'duplicate',false,'spentUnits',p_units,'holoUsed',v_holo,'playUsed',v_play,
    'holoCredits',v_wallet.holo_earned_units-v_holo,'playCredits',v_wallet.play_purchased_units-v_play,
    'itemId',v_item_id,'fundingAllocation',v_funding
  );
end;
$$;
create or replace function public.purchase_tryamm_creator_credit_listing(
 p_user_id uuid,p_listing_id uuid,p_source_id text
) returns jsonb
language plpgsql
security definer
set search_path=public
as $$
declare
 v_listing record;
 v_wallet public.tryamm_credit_wallets%rowtype;
 v_holo bigint:=0;
 v_play bigint:=0;
 v_purchase_id uuid;
 v_allocation jsonb;
 v_prior public.tryamm_creator_credit_purchases%rowtype;
begin
 if p_user_id is null or p_listing_id is null or coalesce(p_source_id,'')='' then
   raise exception 'invalid_creator_credit_purchase';
 end if;

 if p_source_id !~ '^[A-Za-z0-9:_-]{1,96},a.provenance_status,a.rights_status,a.certification_status
 into v_listing
 from public.tryamm_creator_credit_listings l
 join public.commerce_asset_registry a on a.id=l.asset_registry_id
 where l.id=p_listing_id
 for update;

 if not found or v_listing.state<>'published' then raise exception 'creator_listing_unavailable'; end if;
 if v_listing.creator_user_id=p_user_id then raise exception 'creator_self_purchase_blocked'; end if;
 if v_listing.owner_user_id is distinct from v_listing.creator_user_id or
    v_listing.provenance_status is distinct from 'verified' or v_listing.rights_status is distinct from 'verified' or v_listing.certification_status is distinct from 'verified' then
   raise exception 'creator_asset_not_verified';
 end if;

 if v_wallet.status<>'active' or v_wallet.play_refund_debt_units>0 then raise exception 'credit_wallet_not_spendable'; end if;
 if v_wallet.holo_earned_units+v_wallet.play_purchased_units<v_listing.credit_price_units then raise exception 'insufficient_tryamm_credits'; end if;

 v_holo:=least(v_wallet.holo_earned_units,v_listing.credit_price_units);
 v_play:=v_listing.credit_price_units-v_holo;

 update public.tryamm_credit_wallets
 set holo_earned_units=holo_earned_units-v_holo,
     play_purchased_units=play_purchased_units-v_play,
     lifetime_spent=lifetime_spent+v_listing.credit_price_units,
     updated_at=now()
 where user_id=p_user_id;

 if v_holo>0 then
   insert into public.tryamm_credit_ledger(user_id,bucket,event_type,units,source_type,source_id,idempotency_key,metadata)
   values(p_user_id,'HOLO_EARNED','SPEND',-v_holo,'creator_marketplace',p_source_id,'creator-market:'||p_source_id||':holo',
     jsonb_build_object('listingId',p_listing_id,'creatorId',v_listing.creator_user_id,'cashPayoutEligible',false));
 end if;
 if v_play>0 then
   insert into public.tryamm_credit_ledger(user_id,bucket,event_type,units,source_type,source_id,idempotency_key,metadata)
   values(p_user_id,'PLAY_PURCHASED','SPEND',-v_play,'creator_marketplace',p_source_id,'creator-market:'||p_source_id||':play',
     jsonb_build_object('listingId',p_listing_id,'creatorId',v_listing.creator_user_id,'cashPayoutPotential',true));
   v_allocation:=public.allocate_tryamm_play_credit_spend(p_user_id,v_play,p_source_id);
 end if;

 insert into public.tryamm_creator_credit_purchases
   (listing_id,asset_registry_id,buyer_user_id,creator_user_id,source_id,total_units,holo_units,play_units,settlement_state)
 values
   (v_listing.id,v_listing.asset_registry_id,p_user_id,v_listing.creator_user_id,p_source_id,
    v_listing.credit_price_units,v_holo,v_play,case when v_play>0 then 'pending-reconciliation' else 'engagement-only' end)
 returning id into v_purchase_id;

 insert into public.tryamm_credit_entitlements
   (user_id,item_id,entitlement_type,source_id,metadata)
 values
   (p_user_id,'creator-listing:'||v_listing.id::text,'creator-marketplace-asset',p_source_id,
    jsonb_build_object(
      'listingId',v_listing.id,'assetRegistryId',v_listing.asset_registry_id,'creatorUserId',v_listing.creator_user_id,
      'title',v_listing.title,'category',v_listing.category,'licenseScope',v_listing.license_scope,
      'holoUnits',v_holo,'playUnits',v_play,'creatorCashPayoutFromHolo',false
    ));

 perform public.refresh_tryamm_creator_credit_purchase(p_source_id);

 return jsonb_build_object(
   'ok',true,'duplicate',false,'purchaseId',v_purchase_id,'listingId',v_listing.id,
   'totalUnits',v_listing.credit_price_units,'holoUnits',v_holo,'playUnits',v_play,
   'creatorCashPayoutFromHolo',false,'fundingAllocation',coalesce(v_allocation,'{}'::jsonb)
 );
end;
$$; then raise exception 'invalid_credit_reference'; end if;
 perform pg_advisory_xact_lock(hashtextextended('tryamm-credit:'||p_source_id,0));
 insert into public.tryamm_credit_wallets(user_id) values(p_user_id) on conflict do nothing;
 select * into v_wallet from public.tryamm_credit_wallets where user_id=p_user_id for update;
 select * into v_prior from public.tryamm_creator_credit_purchases where source_id=p_source_id;
 if found then
   if v_prior.buyer_user_id is distinct from p_user_id or v_prior.listing_id is distinct from p_listing_id then raise exception 'credit_reference_conflict'; end if;
   return jsonb_build_object('ok',true,'duplicate',true,'purchaseId',v_prior.id,'listingId',v_prior.listing_id,'totalUnits',v_prior.total_units,'holoUnits',v_prior.holo_units,'playUnits',v_prior.play_units);
 end if;
 if exists(select 1 from public.tryamm_credit_entitlements where source_id=p_source_id)
    or exists(select 1 from public.tryamm_credit_ledger where source_id=p_source_id and event_type='SPEND') then raise exception 'credit_reference_conflict'; end if;
 select l.*,a.owner_user_id,a.provenance_status,a.rights_status,a.certification_status
 into v_listing
 from public.tryamm_creator_credit_listings l
 join public.commerce_asset_registry a on a.id=l.asset_registry_id
 where l.id=p_listing_id
 for update;

 if not found or v_listing.state<>'published' then raise exception 'creator_listing_unavailable'; end if;
 if v_listing.creator_user_id=p_user_id then raise exception 'creator_self_purchase_blocked'; end if;
 if v_listing.owner_user_id<>v_listing.creator_user_id or
    v_listing.provenance_status<>'verified' or v_listing.rights_status<>'verified' or v_listing.certification_status<>'verified' then
   raise exception 'creator_asset_not_verified';
 end if;

 if exists(select 1 from public.tryamm_creator_credit_purchases where source_id=p_source_id) then
   select id into v_purchase_id from public.tryamm_creator_credit_purchases where source_id=p_source_id;
   return jsonb_build_object('ok',true,'duplicate',true,'purchaseId',v_purchase_id);
 end if;

 insert into public.tryamm_credit_wallets(user_id) values(p_user_id) on conflict do nothing;
 select * into v_wallet from public.tryamm_credit_wallets where user_id=p_user_id for update;
 if v_wallet.status<>'active' or v_wallet.play_refund_debt_units>0 then raise exception 'credit_wallet_not_spendable'; end if;
 if v_wallet.holo_earned_units+v_wallet.play_purchased_units<v_listing.credit_price_units then raise exception 'insufficient_tryamm_credits'; end if;

 v_holo:=least(v_wallet.holo_earned_units,v_listing.credit_price_units);
 v_play:=v_listing.credit_price_units-v_holo;

 update public.tryamm_credit_wallets
 set holo_earned_units=holo_earned_units-v_holo,
     play_purchased_units=play_purchased_units-v_play,
     lifetime_spent=lifetime_spent+v_listing.credit_price_units,
     updated_at=now()
 where user_id=p_user_id;

 if v_holo>0 then
   insert into public.tryamm_credit_ledger(user_id,bucket,event_type,units,source_type,source_id,idempotency_key,metadata)
   values(p_user_id,'HOLO_EARNED','SPEND',-v_holo,'creator_marketplace',p_source_id,'creator-market:'||p_source_id||':holo',
     jsonb_build_object('listingId',p_listing_id,'creatorId',v_listing.creator_user_id,'cashPayoutEligible',false));
 end if;
 if v_play>0 then
   insert into public.tryamm_credit_ledger(user_id,bucket,event_type,units,source_type,source_id,idempotency_key,metadata)
   values(p_user_id,'PLAY_PURCHASED','SPEND',-v_play,'creator_marketplace',p_source_id,'creator-market:'||p_source_id||':play',
     jsonb_build_object('listingId',p_listing_id,'creatorId',v_listing.creator_user_id,'cashPayoutPotential',true));
   v_allocation:=public.allocate_tryamm_play_credit_spend(p_user_id,v_play,p_source_id);
 end if;

 insert into public.tryamm_creator_credit_purchases
   (listing_id,asset_registry_id,buyer_user_id,creator_user_id,source_id,total_units,holo_units,play_units,settlement_state)
 values
   (v_listing.id,v_listing.asset_registry_id,p_user_id,v_listing.creator_user_id,p_source_id,
    v_listing.credit_price_units,v_holo,v_play,case when v_play>0 then 'pending-reconciliation' else 'engagement-only' end)
 returning id into v_purchase_id;

 insert into public.tryamm_credit_entitlements
   (user_id,item_id,entitlement_type,source_id,metadata)
 values
   (p_user_id,'creator-listing:'||v_listing.id::text,'creator-marketplace-asset',p_source_id,
    jsonb_build_object(
      'listingId',v_listing.id,'assetRegistryId',v_listing.asset_registry_id,'creatorUserId',v_listing.creator_user_id,
      'title',v_listing.title,'category',v_listing.category,'licenseScope',v_listing.license_scope,
      'holoUnits',v_holo,'playUnits',v_play,'creatorCashPayoutFromHolo',false
    ));

 perform public.refresh_tryamm_creator_credit_purchase(p_source_id);

 return jsonb_build_object(
   'ok',true,'duplicate',false,'purchaseId',v_purchase_id,'listingId',v_listing.id,
   'totalUnits',v_listing.credit_price_units,'holoUnits',v_holo,'playUnits',v_play,
   'creatorCashPayoutFromHolo',false,'fundingAllocation',coalesce(v_allocation,'{}'::jsonb)
 );
end;
$$;
revoke all on function public.spend_tryamm_credits(uuid,bigint,text,jsonb) from public,anon,authenticated;
grant execute on function public.spend_tryamm_credits(uuid,bigint,text,jsonb) to service_role;
revoke all on function public.purchase_tryamm_creator_credit_listing(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.purchase_tryamm_creator_credit_listing(uuid,uuid,text) to service_role;
