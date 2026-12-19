begin;
do $$
declare p jsonb:='{"users":[{"id":"simulation"}],"sessions":[],"tracks":[],"rooms":[],"reports":[],"purchases":[]}';
r bigint:=-988;
begin
 perform tryamm_recovery.archive(r,p);
 perform tryamm_recovery.archive(r,p);
 if (tryamm_recovery.restore_copy(r)->'payload') is distinct from p then raise exception 'restore failed'; end if;
 begin
  perform tryamm_recovery.archive(r,'{}');
  raise exception 'collision accepted';
 exception when others then if sqlerrm <> 'Snapshot verification failed' then raise; end if; end;
 update tryamm_recovery.snapshots set sealed=substring(sealed from 1 for 8) where revision=r;
 begin
  perform tryamm_recovery.restore_copy(r);
  raise exception 'damage accepted';
 exception when others then if sqlerrm='damage accepted' then raise; end if; end;
end $$;
select 'passed' as simulation;
rollback;
