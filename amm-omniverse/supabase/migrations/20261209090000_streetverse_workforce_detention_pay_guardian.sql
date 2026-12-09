-- StreetVerse workforce onboarding and driver accessorial claims.
-- Additive only: no payroll execution, wage deductions, or automatic claim approval.
create extension if not exists pgcrypto;

create table if not exists public.streetverse_workforce_onboarding (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  worker_type text not null check (worker_type in ('employee','owner_operator','contractor','applicant')),
  role_code text not null,
  onboarding_status text not null default 'draft' check (onboarding_status in ('draft','in_progress','review_required','approved','rejected','offboarded')),
  checklist jsonb not null default '{}'::jsonb check (jsonb_typeof(checklist) = 'object'),
  training_status text not null default 'not_started' check (training_status in ('not_started','in_progress','complete','expired')),
  microsoft_setup jsonb not null default '{}'::jsonb check (jsonb_typeof(microsoft_setup) = 'object'),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, role_code)
);

create table if not exists public.streetverse_driver_accessorial_claims (
  id uuid primary key default gen_random_uuid(),
  driver_user_id uuid not null references auth.users(id),
  claim_type text not null check (claim_type in ('detention','layover','tonu','stop_off','driver_assist','lumper','tolls','parking','redelivery','storage','washout','other')),
  shipment_reference text not null,
  contract_reference text,
  arrived_at timestamptz,
  released_at timestamptz,
  free_time_minutes integer not null default 0 check (free_time_minutes >= 0),
  rate_cents_per_hour integer not null default 0 check (rate_cents_per_hour >= 0),
  requested_amount_cents bigint not null check (requested_amount_cents >= 0),
  approved_amount_cents bigint check (approved_amount_cents is null or approved_amount_cents >= 0),
  driver_share_basis_points integer not null default 10000 check (driver_share_basis_points between 0 and 10000),
  currency text not null default 'USD' check (currency = upper(currency) and length(currency) = 3),
  status text not null default 'submitted' check (status in ('submitted','under_review','approved','rejected','paid','disputed')),
  evidence_manifest jsonb not null default '[]'::jsonb check (jsonb_typeof(evidence_manifest) = 'array'),
  driver_notes text,
  reviewer_user_id uuid references auth.users(id),
  reviewed_at timestamptz,
  review_note text,
  payroll_reference text,
  paid_at timestamptz,
  idempotency_key text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (driver_user_id, idempotency_key),
  check (released_at is null or arrived_at is null or released_at >= arrived_at),
  check (approved_amount_cents is null or approved_amount_cents <= requested_amount_cents)
);

create table if not exists public.streetverse_workforce_audit_events (
  id bigint generated always as identity primary key,
  actor_user_id uuid,
  subject_user_id uuid,
  entity_type text not null,
  entity_id uuid not null,
  action text not null,
  before_state jsonb,
  after_state jsonb,
  created_at timestamptz not null default now()
);

create index if not exists streetverse_onboarding_user_status_idx
  on public.streetverse_workforce_onboarding(user_id, onboarding_status);
create index if not exists streetverse_accessorial_driver_status_idx
  on public.streetverse_driver_accessorial_claims(driver_user_id, status, created_at desc);
create index if not exists streetverse_accessorial_shipment_idx
  on public.streetverse_driver_accessorial_claims(shipment_reference);
create index if not exists streetverse_workforce_audit_entity_idx
  on public.streetverse_workforce_audit_events(entity_type, entity_id, created_at desc);

alter table public.streetverse_workforce_onboarding enable row level security;
alter table public.streetverse_driver_accessorial_claims enable row level security;
alter table public.streetverse_workforce_audit_events enable row level security;

-- Workers can see their own onboarding and submit/read their own claims.
-- Review, approval, payout, and audit access remain server-side only.
drop policy if exists streetverse_onboarding_read_self on public.streetverse_workforce_onboarding;
create policy streetverse_onboarding_read_self on public.streetverse_workforce_onboarding
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists streetverse_onboarding_insert_self on public.streetverse_workforce_onboarding;
create policy streetverse_onboarding_insert_self on public.streetverse_workforce_onboarding
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists streetverse_accessorial_read_self on public.streetverse_driver_accessorial_claims;
create policy streetverse_accessorial_read_self on public.streetverse_driver_accessorial_claims
  for select to authenticated using (driver_user_id = (select auth.uid()));
drop policy if exists streetverse_accessorial_submit_self on public.streetverse_driver_accessorial_claims;
create policy streetverse_accessorial_submit_self on public.streetverse_driver_accessorial_claims
  for insert to authenticated with check (
    driver_user_id = (select auth.uid())
    and status = 'submitted'
    and driver_share_basis_points = 10000
    and approved_amount_cents is null
    and reviewer_user_id is null
    and reviewed_at is null
    and paid_at is null
    and payroll_reference is null
  );

revoke all on public.streetverse_workforce_audit_events from anon, authenticated;
revoke update, delete on public.streetverse_workforce_onboarding from anon, authenticated;
revoke update, delete on public.streetverse_driver_accessorial_claims from anon, authenticated;
grant select, insert on public.streetverse_workforce_onboarding to authenticated;
grant select, insert on public.streetverse_driver_accessorial_claims to authenticated;

create or replace function public.streetverse_audit_workforce_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_subject uuid;
  v_entity_id uuid;
begin
  if tg_table_name = 'streetverse_workforce_onboarding' then
    if tg_op = 'DELETE' then
      v_subject := old.user_id;
      v_entity_id := old.id;
    else
      v_subject := new.user_id;
      v_entity_id := new.id;
    end if;
  else
    if tg_op = 'DELETE' then
      v_subject := old.driver_user_id;
      v_entity_id := old.id;
    else
      v_subject := new.driver_user_id;
      v_entity_id := new.id;
    end if;
  end if;

  insert into public.streetverse_workforce_audit_events
    (actor_user_id, subject_user_id, entity_type, entity_id, action, before_state, after_state)
  values (
    v_actor, v_subject, tg_table_name,
    v_entity_id, tg_op,
    case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) else null end,
    case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) else null end
  );
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$;

revoke all on function public.streetverse_audit_workforce_change() from public, anon, authenticated;
drop trigger if exists streetverse_onboarding_audit on public.streetverse_workforce_onboarding;
create trigger streetverse_onboarding_audit
  after insert or update or delete on public.streetverse_workforce_onboarding
  for each row execute function public.streetverse_audit_workforce_change();
drop trigger if exists streetverse_accessorial_audit on public.streetverse_driver_accessorial_claims;
create trigger streetverse_accessorial_audit
  after insert or update or delete on public.streetverse_driver_accessorial_claims
  for each row execute function public.streetverse_audit_workforce_change();
