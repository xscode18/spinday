-- SpinDay security update. Paste this whole file into Supabase → SQL Editor → Run.
-- Safe to run on top of 0004, and safe to run again: nothing existing is deleted or changed for visitors.
--
-- What it does:
--   1. Re-locks every SpinDay table so the public browser key can read and write NOTHING directly.
--      (Only the site's server, which holds the secret key, touches the data.)
--   2. Re-locks every SpinDay database function the same way.
--   3. Makes sure the proof-video bucket is private with its size and file-type limits.
--   4. Adds the shared counter the site uses to slow down anyone hammering it (rate limiting).
--   5. Ends with a small report. Every line of it should say "none" or "private".

-- 4 first, so the table exists for the lock-down below.
create table if not exists public.rate_hits (
  key text not null,
  win timestamptz not null,
  n integer not null default 0,
  primary key (key, win)
);

-- Counts one hit for p_key in the current window and says whether it is still within p_limit.
create or replace function public.rate_hit(p_key text, p_window integer, p_limit integer)
returns boolean
language plpgsql security definer set search_path = public as $$
declare w timestamptz; c integer;
begin
  w := to_timestamp(floor(extract(epoch from now()) / greatest(p_window, 1)) * greatest(p_window, 1));
  insert into public.rate_hits (key, win, n) values (p_key, w, 1)
  on conflict (key, win) do update set n = public.rate_hits.n + 1
  returning n into c;
  -- Housekeeping now and then: old windows are useless.
  if random() < 0.02 then
    delete from public.rate_hits where win < now() - interval '1 hour';
  end if;
  return c <= p_limit;
end $$;

-- 1. Tables: row-level security on, and no rights at all for the browser roles.
do $$
declare t text;
begin
  foreach t in array array['wallets', 'spins', 'purchases', 'guest_ip_days', 'subscriptions', 'profiles', 'videos', 'video_likes', 'rate_hits']
  loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table public.%I enable row level security', t);
      execute format('revoke all on table public.%I from public, anon, authenticated', t);
    end if;
  end loop;
end $$;

-- 2. Functions: only the server (service role) may call them.
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as sig
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('use_spin', 'add_credits', 'merge_owner', 'board_videos', 'board_spins', 'board_streaks', 'rate_hit')
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.sig);
    execute format('grant execute on function %s to service_role', f.sig);
  end loop;
end $$;

-- 3. Proof videos stay private: only short-lived links made by the server can play them.
update storage.buckets
set public = false, file_size_limit = 52428800, allowed_mime_types = array['video/mp4', 'video/quicktime', 'video/webm']
where id = 'proofs';

-- 5. Report. Expected: none / none / none / private / none.
select 'Tables without row-level security' as item,
       coalesce((select string_agg(c.relname, ', ') from pg_class c join pg_namespace n on n.oid = c.relnamespace
                 where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity), 'none') as result
union all
select 'Tables the public browser key can read or change',
       coalesce((select string_agg(distinct table_name, ', ') from information_schema.role_table_grants
                 where table_schema = 'public' and grantee in ('anon', 'authenticated', 'PUBLIC')), 'none')
union all
select 'Functions the public browser key can call',
       coalesce((select string_agg(p.proname, ', ') from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                 where n.nspname = 'public'
                   and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute'))), 'none')
union all
select 'Proof video bucket',
       coalesce((select case when public then 'PUBLIC (should be private)' else 'private' end from storage.buckets where id = 'proofs'), 'missing')
union all
select 'Extra access rules on stored files',
       coalesce((select string_agg(policyname, ', ') from pg_policies where schemaname = 'storage' and tablename = 'objects'), 'none');
