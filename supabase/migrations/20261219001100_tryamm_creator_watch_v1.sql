do $$ begin
 perform cron.schedule('tryamm-creator-watch-v1','45 8 * * *',$job$
 do $watch$ begin
 if not exists(select 1 from tryamm_recovery.status st join tryamm_recovery.snapshots s using(revision)
 where st.outcome='verified' and st.checked_at>now()-interval '2 hours')
 then raise warning 'TRYAMM creator backup not verified. Check import and daily status.'; end if;
 if pg_total_relation_size('tryamm_recovery.snapshots')>52428800 then raise warning 'TRYAMM snapshots exceed 50 MiB. Review capacity.'; end if;
 end $watch$;
 $job$);
end $$;
