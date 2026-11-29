-- Separate portal Supabase ONLY. Apply AFTER all supabase/migrations.
-- Do NOT apply to the original Google-only production project.
-- Legacy helper name retained so existing policies/RPC signatures stay unchanged.
begin;
do $$ begin
  if exists(select 1 from public.garden_saves)
    and coalesce(pg_catalog.obj_description('public.has_google_session()'::regprocedure,'pg_proc'),'')
      not like 'Portal-only override:%' then
    raise exception 'Portal setup requires a new empty garden database. Original project must not be modified.';
  end if;
end $$;
create or replace function public.has_google_session()
returns boolean language sql stable set search_path='' as $$
  select auth.uid() is not null and (
    coalesce(auth.jwt()->>'is_anonymous','')='true'
    or (coalesce(auth.jwt()->>'is_anonymous','')='false'
      and (coalesce(auth.jwt()->'app_metadata'->>'provider','')='google'
        or coalesce(auth.jwt()->'app_metadata'->'providers','[]'::jsonb) ? 'google'))
  );
$$;
revoke all on function public.has_google_session() from public,anon,authenticated;
grant execute on function public.has_google_session() to authenticated;
comment on function public.has_google_session() is
  'Portal-only override: verified anonymous Auth or Google session. Never install on original production.';
commit;
