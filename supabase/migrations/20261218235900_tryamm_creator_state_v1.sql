create table public.tryamm_creator_state_v1 (
  id text primary key check (id='creator-live'),
  revision bigint not null default 1 check (revision>0),
  payload jsonb not null check (jsonb_typeof(payload)='object' and payload ?& array['users','sessions','rooms','purchases','reports','tracks'] and jsonb_typeof(payload->'users')='array')
);
alter table public.tryamm_creator_state_v1 enable row level security;
revoke all on public.tryamm_creator_state_v1 from public, anon, authenticated, service_role;
grant select,insert,update on public.tryamm_creator_state_v1 to service_role;