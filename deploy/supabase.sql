begin;
create table if not exists public.china2028_plans (
  id text primary key,
  version integer not null,
  data jsonb not null
);
alter table public.china2028_plans enable row level security;
revoke all on public.china2028_plans from public, anon, authenticated;
grant select, insert, update on public.china2028_plans to service_role;
notify pgrst, 'reload schema';
create extension if not exists pg_cron;
select cron.schedule('china2028-verificar-planos', '0 12 * * *',
  'select version from public.china2028_plans limit 1');
commit;
