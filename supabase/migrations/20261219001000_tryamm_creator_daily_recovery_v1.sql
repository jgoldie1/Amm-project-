create extension if not exists pg_cron;
create schema tryamm_recovery;
revoke all on schema tryamm_recovery from public,anon,authenticated,service_role;
create table tryamm_recovery.snapshots(
 revision bigint primary key, saved_at timestamptz not null default clock_timestamp(),
 key_id uuid not null, sealed bytea not null);
create table tryamm_recovery.status(
 singleton boolean primary key default true check(singleton), checked_at timestamptz not null,
 outcome text not null, revision bigint);
revoke all on all tables in schema tryamm_recovery from public,anon,authenticated,service_role;
do $$ begin
 perform vault.create_secret(encode(extensions.gen_random_bytes(32),'hex'),'tryamm_creator_recovery_v1');
end $$;
create function tryamm_recovery.restore_copy(r bigint) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare doc jsonb;
begin
 select extensions.pgp_sym_decrypt(s.sealed,v.decrypted_secret)::jsonb into strict doc
 from tryamm_recovery.snapshots s join vault.decrypted_secrets v on v.id=s.key_id where s.revision=r;
 if (doc->>'revision')::bigint is distinct from r or doc->>'id' is distinct from 'creator-live'
 or jsonb_typeof(doc->'payload') is distinct from 'object' then raise exception 'Invalid snapshot'; end if;
 return doc;
end $$;
create function tryamm_recovery.archive(r bigint,p jsonb) returns void
language plpgsql security invoker set search_path='' as $$
declare doc jsonb:=jsonb_build_object('id','creator-live','revision',r,'payload',p);
begin
 if not exists(select from tryamm_recovery.snapshots where revision=r) then
 insert into tryamm_recovery.snapshots(revision,key_id,sealed)
 select r,id,extensions.pgp_sym_encrypt(doc::text,decrypted_secret,'cipher-algo=aes256,compress-algo=1')
 from vault.decrypted_secrets where name='tryamm_creator_recovery_v1';
 end if;
 if tryamm_recovery.restore_copy(r) is distinct from doc then raise exception 'Snapshot verification failed'; end if;
end $$;
create function tryamm_recovery.daily() returns text
language plpgsql security invoker set search_path='' as $$
declare r bigint; p jsonb; result text;
begin
 perform pg_advisory_xact_lock(396125,988);
 select revision,payload into r,p from public.tryamm_creator_state_v1 where id='creator-live';
 if r is null then
   select max(revision) into r from tryamm_recovery.snapshots;
   if r is null then result:='awaiting_import';
   else perform tryamm_recovery.restore_copy(r); result:='missing_source_recovery_ready'; end if;
 else
   if exists(select from tryamm_recovery.snapshots where revision>r) then raise exception 'Source revision regressed'; end if;
   perform tryamm_recovery.archive(r,p);
   result:='verified';
 end if;
 insert into tryamm_recovery.status(singleton,checked_at,outcome,revision) values(true,clock_timestamp(),result,r)
 on conflict(singleton) do update set checked_at=excluded.checked_at,outcome=excluded.outcome,revision=excluded.revision;
 return result;
end $$;
revoke execute on all functions in schema tryamm_recovery from public,anon,authenticated,service_role;
do $$ begin
 perform cron.schedule('tryamm-creator-daily-v1','15 8 * * *','select tryamm_recovery.daily()');
 perform tryamm_recovery.daily();
end $$;
