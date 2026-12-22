-- Consolidated schema for reference only. Prefer applying the ordered files in supabase/migrations.

-- ===== 20261221132436_bindass_initial_schema.sql =====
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


-- ===== 20261221133319_content_operations_and_policy_cleanup.sql =====
create extension if not exists pgcrypto;

drop policy if exists "admin manages profiles" on public.profiles;
drop policy if exists "profile self read" on public.profiles;
drop policy if exists "profile self insert as user" on public.profiles;
drop policy if exists "profile self update nonprivileged" on public.profiles;
create policy "profiles read own or admin" on public.profiles for select to authenticated
using ((select auth.uid()) = id or (select private.is_admin()));
create policy "profiles insert own user" on public.profiles for insert to authenticated
with check ((select auth.uid()) = id and role = 'user');
create policy "profiles update own user" on public.profiles for update to authenticated
using ((select auth.uid()) = id and role = 'user')
with check ((select auth.uid()) = id and role = 'user');
create policy "admin update profiles" on public.profiles for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin delete profiles" on public.profiles for delete to authenticated
using ((select private.is_admin()));

drop policy if exists "published jobs readable" on public.job_posts;
drop policy if exists "admin reads all jobs" on public.job_posts;
drop policy if exists "admin manages jobs" on public.job_posts;
create policy "jobs readable published or admin" on public.job_posts for select to anon, authenticated
using (is_published or (select private.is_admin()));
create policy "admin inserts jobs" on public.job_posts for insert to authenticated
with check ((select private.is_admin()));
create policy "admin updates jobs" on public.job_posts for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin deletes jobs" on public.job_posts for delete to authenticated
using ((select private.is_admin()));

drop policy if exists "published pages readable" on public.site_pages;
drop policy if exists "admin reads all pages" on public.site_pages;
drop policy if exists "admin manages pages" on public.site_pages;
create policy "pages readable published or admin" on public.site_pages for select to anon, authenticated
using (is_published or (select private.is_admin()));
create policy "admin inserts pages" on public.site_pages for insert to authenticated
with check ((select private.is_admin()));
create policy "admin updates pages" on public.site_pages for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin deletes pages" on public.site_pages for delete to authenticated
using ((select private.is_admin()));

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 1 and 100),
  job_title text not null check (char_length(job_title) between 1 and 160),
  is_leadership boolean not null default false,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.team_members enable row level security;
grant select on public.team_members to anon, authenticated;
grant insert, update, delete on public.team_members to authenticated;
create policy "active team public readable" on public.team_members for select to anon, authenticated
using (is_active or (select private.is_admin()));
create policy "admin inserts team" on public.team_members for insert to authenticated
with check ((select private.is_admin()));
create policy "admin updates team" on public.team_members for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin deletes team" on public.team_members for delete to authenticated
using ((select private.is_admin()));

create table if not exists public.career_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  job_post_id uuid references public.job_posts(id) on delete set null,
  applicant_name text not null check (char_length(applicant_name) between 1 and 100),
  email text not null,
  phone text,
  resume_url text,
  cover_note text not null default '' check (char_length(cover_note) <= 5000),
  status text not null default 'new' check (status in ('new','reviewing','shortlisted','rejected','hired')),
  created_at timestamptz not null default now()
);
alter table public.career_applications enable row level security;
grant select, insert on public.career_applications to authenticated;
create policy "applicants create own application" on public.career_applications for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy "admin reads applications" on public.career_applications for select to authenticated
using ((select private.is_admin()));
create policy "admin updates applications" on public.career_applications for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));

create table if not exists public.portfolio_gate (
  id integer primary key default 1 check (id = 1),
  password_hash text not null,
  updated_at timestamptz not null default now()
);
alter table public.portfolio_gate enable row level security;
revoke all on public.portfolio_gate from anon, authenticated;
grant select, insert, update on public.portfolio_gate to authenticated;
create policy "admin reads portfolio gate" on public.portfolio_gate for select to authenticated
using ((select private.is_admin()));
create policy "admin inserts portfolio gate" on public.portfolio_gate for insert to authenticated
with check ((select private.is_admin()));
create policy "admin updates portfolio gate" on public.portfolio_gate for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));

revoke all on public.portfolio_projects from anon, authenticated;
grant select, insert, update, delete on public.portfolio_projects to authenticated;
drop policy if exists "admin manages portfolio" on public.portfolio_projects;
create policy "admin reads portfolio" on public.portfolio_projects for select to authenticated
using ((select private.is_admin()));
create policy "admin inserts portfolio" on public.portfolio_projects for insert to authenticated
with check ((select private.is_admin()));
create policy "admin updates portfolio" on public.portfolio_projects for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin deletes portfolio" on public.portfolio_projects for delete to authenticated
using ((select private.is_admin()));

insert into public.team_members(full_name,job_title,is_leadership,sort_order) values
('Neeraj Kumar Singh','Owner & Proprietor',true,1),
('Rani Devi','Senior Leads Executive & Head of Human Resources',true,2),
('Shrijee Singh','Managing Director & Business Relationship Executive',true,3),
('Arnav Singh','Vice President, Marketing & Development / Business Strategy Lead',true,4),
('Anshool Singh','Head of Sales & Client Relations',true,5),
('Manish Pandey','Senior Web Developer',false,1),
('Harid Paswan','Application Developer',false,2),
('Amit Saxena','Backend Developer',false,3),
('Priya Dwivedi','UI/UX Designer',false,4),
('Akshara Patel','Graphic & Visual Designer',false,5),
('Divya Singh','Social Media Executive',false,6),
('Mohit Yadav','Digital Marketing Executive',false,7),
('Rajnish Ranjan','Business Development Executive',false,8),
('Anita Singh','Human Resources Executive',false,9),
('Shivam Soni','Frontend Developer',false,10),
('Aditya Barode','Mobile App Developer',false,11),
('Tarandeep Singh','SEO & Content Executive',false,12),
('Kajal Agarwal','Client Support Executive',false,13),
('Dhruv Sharma','Software Tester & QA Executive',false,14),
('Suprit Raj','Technical Support Executive',false,15),
('Manvi Solanki','Content & Outreach Executive',false,16);


-- ===== 20261221133325_rls_policy_refinement.sql =====
drop policy if exists "active team public readable" on public.team_members;
create policy "team public active read" on public.team_members for select to anon
using (is_active);
create policy "team authenticated read" on public.team_members for select to authenticated
using (is_active or (select private.is_admin()));
drop policy if exists "profiles update own user" on public.profiles;
drop policy if exists "admin update profiles" on public.profiles;
create policy "profiles update own or admin" on public.profiles for update to authenticated
using (((select auth.uid()) = id and role = 'user') or (select private.is_admin()))
with check (((select auth.uid()) = id and role = 'user') or (select private.is_admin()));


-- ===== 20261221133404_portfolio_password_gate_and_seed.sql =====
create table if not exists public.portfolio_access_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  succeeded boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.portfolio_access_attempts enable row level security;
revoke all on public.portfolio_access_attempts from anon, authenticated;

create or replace function public.unlock_portfolio(p_password text)
returns table(title text, website_url text)
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_hash text; v_ok boolean := false;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if (select count(*) from public.portfolio_access_attempts a where a.user_id=v_user and a.created_at>now()-interval '15 minutes' and not a.succeeded)>=5 then raise exception 'Too many attempts. Try again later.'; end if;
  select pg.password_hash into v_hash from public.portfolio_gate pg where pg.id=1;
  if v_hash is not null and p_password ~ '^[0-9]{20}$' then v_ok := (crypt(p_password,v_hash)=v_hash); end if;
  insert into public.portfolio_access_attempts(user_id,succeeded) values(v_user,v_ok);
  if not v_ok then raise exception 'Invalid portfolio password'; end if;
  return query select p.title,p.website_url from public.portfolio_projects p where p.is_published order by p.created_at desc;
end; $$;
revoke all on function public.unlock_portfolio(text) from public, anon;
grant execute on function public.unlock_portfolio(text) to authenticated;

create or replace function public.set_portfolio_password(p_password text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not (select private.is_admin()) then raise exception 'Administrator access required'; end if;
  if p_password !~ '^[0-9]{20}$' then raise exception 'Password must contain exactly 20 digits'; end if;
  insert into public.portfolio_gate(id,password_hash,updated_at) values(1,crypt(p_password,gen_salt('bf',12)),now())
  on conflict(id) do update set password_hash=excluded.password_hash,updated_at=now();
end; $$;
revoke all on function public.set_portfolio_password(text) from public, anon;
grant execute on function public.set_portfolio_password(text) to authenticated;

insert into public.portfolio_projects(title,website_url,is_published) values
('Gallabox','https://gallabox.com',true),('Essajees Atelier','https://essajeesatelier.com',true),('The Johri Jaipur','https://thejohrijaipur.com',true),('Captains Rest','https://captainsrest.com',true),('Masque Restaurant','https://masquerestaurant.com',true),('Subko Coffee','https://subko.coffee',true),('Le15','https://le15.com',true),('Cord Studio','https://cordstudio.in',true),('Beruru','https://beruru.com',true),('Daughter Earth','https://daughter.earth',true),('Postcard Resorts','https://postcardresorts.com',true),('SaffronStays','https://saffronstays.com',true),('Tree of Life Resorts','https://treeofliferesorts.com',true),('Bombay Sweet Shop','https://bombaysweetshop.com',true),('Nicobar','https://nicobar.com',true),('Bombay Shirts','https://bombayshirts.com',true),('No Nasties','https://nonasties.in',true),('Phool','https://phool.co',true),('Just Herbs','https://justherbs.in',true),('MagicTree','https://magictreep.com',true);


-- ===== 20261221133514_verified_admin_promotion.sql =====
create or replace function public.promote_verified_bindass_admin()
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid();
begin
  if v_user is null then return false; end if;
  if exists(select 1 from auth.users u where u.id=v_user and lower(u.email)='work.neerajsingh09@gmail.com' and u.email_confirmed_at is not null and u.phone='+917321973617' and u.phone_confirmed_at is not null) then
    update public.profiles set role='admin',updated_at=now() where id=v_user;
    return true;
  end if;
  return false;
end; $$;
revoke all on function public.promote_verified_bindass_admin() from public, anon;
grant execute on function public.promote_verified_bindass_admin() to authenticated;


-- ===== 20261221133607_seed_career_openings_and_indexes.sql =====
insert into public.job_posts(title,description,is_published) values
('Sales Intern','Support lead research, initial outreach, follow-ups and sales coordination. Clear communication, reliability and willingness to learn are valued.',true),
('Canva Designer','Create and adapt social media creatives, presentations and simple brand assets using Canva. A portfolio or examples of design work are welcome.',true),
('Outreach & Email Writer','Prepare clear outreach messages and professional email drafts, organize prospect communication and support follow-up workflows. Strong written communication is important.',true);
create index if not exists career_applications_created_at_idx on public.career_applications(created_at desc);
create index if not exists portfolio_attempts_user_created_idx on public.portfolio_access_attempts(user_id,created_at desc);
create index if not exists enquiries_created_at_idx on public.enquiries(created_at desc);


-- ===== 20261221133735_blog_content_management.sql =====
create table if not exists public.blog_posts (
 id uuid primary key default gen_random_uuid(),
 title text not null check(char_length(title) between 1 and 180),
 slug text not null unique,
 excerpt text not null default '' check(char_length(excerpt)<=500),
 content text not null default '' check(char_length(content)<=20000),
 is_published boolean not null default false,
 published_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.blog_posts enable row level security;
grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;
create policy "published blogs or admin read" on public.blog_posts for select to anon, authenticated
using(is_published or (select private.is_admin()));
create policy "admin inserts blogs" on public.blog_posts for insert to authenticated with check((select private.is_admin()));
create policy "admin updates blogs" on public.blog_posts for update to authenticated using((select private.is_admin())) with check((select private.is_admin()));
create policy "admin deletes blogs" on public.blog_posts for delete to authenticated using((select private.is_admin()));


-- ===== 20261221133834_enquiry_contact_preferences.sql =====
alter table public.enquiries
 add column if not exists whatsapp text,
 add column if not exists website_url text,
 add column if not exists preferred_contact text,
 add column if not exists preferred_time text,
 add column if not exists preferred_date_range text,
 add column if not exists additional_info text;
