-- Staging only. Review before applying. Sync is opt-in.
begin;
create table public.benny_checkpoint (
 owner uuid primary key references auth.users(id) on delete cascade,
 question text not null check(length(trim(question)) between 1 and 600),
 answer text not null check(length(trim(answer)) between 1 and 6000)
);
alter table public.benny_checkpoint enable row level security;
alter table public.benny_checkpoint force row level security;
revoke all on public.benny_checkpoint from public,anon,authenticated;
grant select,insert,update,delete on public.benny_checkpoint to authenticated;
create policy own_checkpoint on public.benny_checkpoint for all to authenticated
 using ((select auth.uid())=owner) with check ((select auth.uid())=owner);
commit;
