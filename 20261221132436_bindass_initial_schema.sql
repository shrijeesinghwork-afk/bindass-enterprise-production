-- Bindass Enterprise initial schema.
-- Run in Supabase SQL Editor only after reviewing the project and backup state.
create schema if not exists private;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 100),
  email text,
  phone text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  name text not null check (char_length(name) between 1 and 100),
  email text not null,
  phone text,
  company text,
  service text,
  budget text,
  details text not null check (char_length(details) between 1 and 5000),
  status text not null default 'new' check (status in ('new','in_progress','closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.job_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  website_url text not null,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.site_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  content jsonb not null default '{}'::jsonb,
  is_published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  event_type text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Admin helper is isolated in a non-exposed schema and checks auth.uid().
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;

revoke all on function private.is_admin() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

alter table public.profiles enable row level security;
alter table public.enquiries enable row level security;
alter table public.job_posts enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.site_pages enable row level security;
alter table public.audit_logs enable row level security;

-- Table privileges. Public/anon can only submit no enquiry directly; endpoint requires auth.
grant select, insert, update on public.profiles to authenticated;
grant select, insert on public.enquiries to authenticated;
grant select on public.job_posts to anon, authenticated;
grant select on public.site_pages to anon, authenticated;
grant select, insert, update, delete on public.job_posts to authenticated;
grant select, insert, update, delete on public.portfolio_projects to authenticated;
grant select, insert, update, delete on public.site_pages to authenticated;
grant select on public.audit_logs to authenticated;
grant insert on public.audit_logs to authenticated;

create policy "profile self read" on public.profiles for select to authenticated
using ((select auth.uid()) = id or (select private.is_admin()));
create policy "profile self insert as user" on public.profiles for insert to authenticated
with check ((select auth.uid()) = id and role = 'user');
create policy "profile self update nonprivileged" on public.profiles for update to authenticated
using ((select auth.uid()) = id and role = 'user')
with check ((select auth.uid()) = id and role = 'user');
create policy "admin manages profiles" on public.profiles for all to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "signed-in user creates own enquiry" on public.enquiries for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy "admin reads enquiries" on public.enquiries for select to authenticated
using ((select private.is_admin()));
create policy "admin updates enquiries" on public.enquiries for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "published jobs readable" on public.job_posts for select to anon, authenticated
using (is_published or (select private.is_admin()));
create policy "admin manages jobs" on public.job_posts for all to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));

-- Portfolio records are not public by default; the password-gate service is a later server module.
create policy "admin manages portfolio" on public.portfolio_projects for all to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "published pages readable" on public.site_pages for select to anon, authenticated
using (is_published or (select private.is_admin()));
create policy "admin manages pages" on public.site_pages for all to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "admin reads audit logs" on public.audit_logs for select to authenticated
using ((select private.is_admin()));
create policy "signed-in user writes own audit log" on public.audit_logs for insert to authenticated
with check ((select auth.uid()) = user_id);

-- Do not expose admin role promotion to the browser. Promote only after verifying the
-- intended administrator account UUID in Supabase Auth:
-- update public.profiles set role='admin' where id='<AUTH_USER_UUID>';
